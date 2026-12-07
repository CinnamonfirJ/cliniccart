/**
 * ClinicCart MCP server: lets an AI purchasing assistant browse the catalog, check an order and place it.
 * Imported orders run the same pre-order checks as the website (exchange rate, batch certificate, import duties),
 * each paid through PennyHound and refunded if the data is wrong or missing. An order is placed only if every
 * check passes.
 *
 *   PENNYHOUND_API_KEY=ck_… [PENNYHOUND_GATEWAY=…] npx tsx mcp/server.ts      (stdio)
 */
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { CATEGORIES, PRODUCTS, productById } from '../src/data/products';
import { COUNTRY, decide, envFrom, planChecks, protectionFee, runCheck, type Country, type OrderItem } from '../src/lib/checks';

const server = new McpServer({ name: 'cliniccart', version: '0.1.0' });
const text = (obj: unknown) => ({ content: [{ type: 'text' as const, text: typeof obj === 'string' ? obj : JSON.stringify(obj, null, 2) }] });

const item = z.object({
  productId: z.string().describe('Product id from search_products'),
  lot: z.string().optional().describe('Batch (lot) number, required for imported products'),
  qty: z.number().int().min(1).max(5000).describe('Number of units (boxes, packs, bottles)'),
});
const country = z.enum(['NG', 'GH', 'KE']).describe('Delivery country: NG Nigeria, GH Ghana, KE Kenya');

const summary = (p: (typeof PRODUCTS)[number]) => ({
  id: p.id,
  name: p.name,
  brand: p.brand,
  category: p.category,
  price: p.price,
  unit: p.unit,
  imported: p.imported ? { from: p.imported.originName, lots: p.imported.lots.map((l) => ({ lot: l.lot, size: l.size, stock: l.stock })) } : null,
  stock: p.stock,
});

server.registerTool(
  'search_products',
  {
    description: 'Search the ClinicCart catalog of medical supplies (gloves, masks, syringes, wound care, diagnostics, disinfection).',
    inputSchema: { query: z.string().optional(), category: z.enum(CATEGORIES.map((c) => c.id) as [string, ...string[]]).optional() },
  },
  async ({ query, category }) => {
    const q = (query ?? '').toLowerCase();
    const hits = PRODUCTS.filter((p) => (!category || p.category === category) && (!q || `${p.name} ${p.brand} ${p.blurb}`.toLowerCase().includes(q)));
    return text(hits.map(summary));
  },
);

server.registerTool(
  'get_product',
  { description: 'Full details of one product, including specifications and available batches.', inputSchema: { productId: z.string() } },
  async ({ productId }) => {
    const p = productById(productId);
    return p ? text({ ...summary(p), description: p.description, specs: Object.fromEntries(p.specs) }) : text(`No product ${productId}.`);
  },
);

async function check(items: OrderItem[], c: Country) {
  for (const i of items) {
    const p = productById(i.productId);
    if (!p) throw new Error(`Unknown product ${i.productId}`);
    if (p.imported && !p.imported.lots.some((l) => l.lot === i.lot)) throw new Error(`${p.name} needs a lot: ${p.imported.lots.map((l) => l.lot).join(', ')}`);
  }
  const specs = planChecks(items, c);
  if (!specs.length) return { checks: [], placed: true, reasons: [] as string[] };
  const env = envFrom(process.env);
  if (!env) throw new Error('PENNYHOUND_API_KEY is not set, so imported orders cannot be checked.');
  const checks = [];
  for (const s of specs) checks.push(await runCheck(s, env));
  return { checks, ...decide(checks) };
}

const total = (items: OrderItem[]) => items.reduce((s, i) => s + (productById(i.productId)?.price ?? 0) * i.qty, 0);

server.registerTool(
  'check_order',
  {
    description:
      'Run the pre-order checks for an order without placing it. Imported items need three checks: exchange rate, batch quality certificate, and import duties. Each costs the store one cent and is refunded if the data is wrong or missing.',
    inputSchema: { items: z.array(item).min(1), country },
  },
  async ({ items, country: c }) => {
    const r = await check(items, c);
    return text({ orderValueUsd: total(items), deliverTo: COUNTRY[c], safeToOrder: r.placed, problems: r.reasons, checks: r.checks });
  },
);

server.registerTool(
  'place_order',
  {
    description: 'Check and place an order. If any pre-order check fails, the order is NOT placed and nothing is charged for it.',
    inputSchema: { items: z.array(item).min(1), country, clinic: z.string().describe('Clinic or pharmacy name'), address: z.string().describe('Street address and city') },
  },
  async ({ items, country: c, clinic, address }) => {
    const r = await check(items, c);
    const value = total(items);
    if (!r.placed) return text({ status: 'blocked', orderValueUsd: value, reasons: r.reasons, checks: r.checks, note: 'Nothing was ordered or charged.' });
    const id = `CC-${Date.now().toString(36).toUpperCase().slice(-6)}`;
    return text({ status: 'placed', orderId: id, clinic, address, deliverTo: COUNTRY[c], orderValueUsd: value, orderProtectionUsd: r.checks.length ? protectionFee(value) : 0, checks: r.checks });
  },
);

await server.connect(new StdioServerTransport());

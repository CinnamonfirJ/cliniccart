/**
 * Pre-order checks for imported lines. Runs on the server (api/check.ts) and in the MCP server, never in the
 * browser: it holds the PennyHound API key. Each check is one paid call through PennyHound, which pays the data
 * provider only if the data arrives exactly as promised and refunds the store otherwise.
 *
 * No DOM, no React: plain fetch, so Node and the Vercel runtime can both import it.
 */
import { productById } from '../data/products';

export type Country = 'NG' | 'GH' | 'KE';
export const COUNTRY: Record<Country, string> = { NG: 'Nigeria', GH: 'Ghana', KE: 'Kenya' };
export const CURRENCY: Record<Country, string> = { NG: 'NGN', GH: 'GHS', KE: 'KES' };

export interface OrderItem {
  productId: string;
  lot?: string;
  qty: number;
}

export type CheckKind = 'fx' | 'cert' | 'duty';

export interface CheckSpec {
  key: string;
  kind: CheckKind;
  title: string;
  /** Inputs the server re-validates; never forwarded blindly. */
  params: { country: Country; lot?: string; origin?: string; hs?: string; valueUsd?: number };
}

export interface CheckResult {
  key: string;
  kind: CheckKind;
  title: string;
  ok: boolean;
  /** passed | failed (data wrong or missing: refunded) | unavailable (not attempted or not charged) */
  status: 'passed' | 'failed' | 'unavailable';
  headline: string;
  detail: string;
  proofUrl: string | null;
}

const isCountry = (c: unknown): c is Country => c === 'NG' || c === 'GH' || c === 'KE';

export function importedItems(items: OrderItem[]) {
  return items.filter((i) => productById(i.productId)?.imported && i.lot);
}

export function planChecks(items: OrderItem[], country: Country): CheckSpec[] {
  const imported = importedItems(items);
  if (!imported.length) return [];
  const p0 = productById(imported[0].productId)!.imported!;
  const valueUsd = Math.round(imported.reduce((s, i) => s + productById(i.productId)!.price * i.qty, 0));
  return [
    { key: 'fx', kind: 'fx', title: `Today's exchange rate, USD to ${CURRENCY[country]}`, params: { country } },
    ...[...new Set(imported.map((i) => i.lot!))].map((lot) => ({
      key: `cert-${lot}`,
      kind: 'cert' as const,
      title: `Quality certificate for batch ${lot}`,
      params: { country, lot },
    })),
    {
      key: 'duty',
      kind: 'duty',
      title: `Import duties and taxes, ${p0.originName} to ${COUNTRY[country]}`,
      params: { country, origin: p0.origin, hs: p0.hs, valueUsd },
    },
  ];
}

/** Server side: rebuild the PennyHound query from a spec, rejecting anything the catalog doesn't sell. */
function queryFor(spec: CheckSpec): Record<string, string> {
  const { country, lot, origin, hs, valueUsd } = spec.params;
  if (!isCountry(country)) throw new Error('unsupported country');
  if (spec.kind === 'fx') return { pair: `USD${CURRENCY[country]}` };
  if (spec.kind === 'cert') {
    const known = productById('nitrile-exam-m')!.imported!.lots.some((l) => l.lot === lot);
    if (!lot || !known) throw new Error('unknown batch');
    return { lot };
  }
  if (!origin || !hs || !valueUsd || valueUsd < 1 || valueUsd > 50_000) throw new Error('bad duty request');
  return { hs, origin, dest: country, value: String(Math.round(valueUsd)) };
}

export interface Env {
  gateway: string;
  apiKey: string;
}

let services: { at: number; gateway: string; ids: Record<string, string> } | null = null;
async function serviceIds(gateway: string) {
  if (services && services.gateway === gateway && Date.now() - services.at < 300_000) return services.ids;
  const r = await fetch(`${gateway}/v1/config`, { signal: AbortSignal.timeout(60_000) });
  if (!r.ok) throw new Error(`order protection service answered ${r.status}`);
  const ids = (await r.json())?.demo?.services ?? {};
  services = { at: Date.now(), gateway, ids };
  return ids as Record<string, string>;
}

const SERVICE: Record<CheckKind, string> = { fx: 'fxLive', cert: 'batchCert', duty: 'landedCost' };

const fmt = (n: number, d = 0) => n.toLocaleString('en-US', { maximumFractionDigits: d });
const day = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

function describePass(kind: CheckKind, d: any): string {
  if (kind === 'fx') return `1 USD = ${fmt(Number(d.rate), 2)} ${String(d.pair).slice(3)}, from a live market feed.`;
  if (kind === 'cert') return `Matches the manufacturer's registered certificate: ${d.standard}, AQL ${d.aql}, lab-tested ${day(d.tested)}.`;
  return `${fmt(Number(d.landedCost))} ${d.currency} delivered, including ${d.dutyPct}% import duty and ${d.vatPct}% VAT.`;
}

const FAIL: Record<CheckKind, { delivered: string; missing: string }> = {
  fx: { delivered: "The exchange rate we received didn't match the rate we were quoted.", missing: "The exchange-rate provider didn't respond." },
  cert: {
    delivered: "The certificate supplied for this batch doesn't match the manufacturer's registered certificate.",
    missing: "The certificate provider didn't respond.",
  },
  duty: { delivered: "The duty calculation we received didn't match the quote.", missing: "The customs-duty provider didn't respond, so the import cost can't be confirmed." },
};

export async function runCheck(spec: CheckSpec, env: Env): Promise<CheckResult> {
  const base = { key: spec.key, kind: spec.kind, title: spec.title };
  const ids = await serviceIds(env.gateway);
  const id = ids[SERVICE[spec.kind]];
  if (!id) return { ...base, ok: false, status: 'unavailable', headline: 'Check not available', detail: 'This check is not offered right now.', proofUrl: null };
  const qs = new URLSearchParams(queryFor(spec)).toString();
  const r = await fetch(`${env.gateway}/v1/protected/${id}?${qs}`, { headers: { authorization: `Bearer ${env.apiKey}` }, signal: AbortSignal.timeout(120_000) });
  const text = await r.text();
  let json: any = null;
  try {
    json = JSON.parse(text);
  } catch {
    /* not JSON */
  }
  const outcome = r.headers.get('x-pennyhound-outcome') ?? json?.outcome ?? (r.ok ? 'paid' : 'not-charged');
  const proofUrl = r.headers.get('x-pennyhound-receipt') ?? json?.receipt ?? null;
  if (outcome === 'paid') return { ...base, ok: true, status: 'passed', headline: 'Verified', detail: describePass(spec.kind, json), proofUrl };
  if (outcome === 'refunded') {
    const delivered = !/did not respond/i.test(json?.error ?? '');
    return { ...base, ok: false, status: 'failed', headline: 'Could not be verified', detail: delivered ? FAIL[spec.kind].delivered : FAIL[spec.kind].missing, proofUrl };
  }
  return { ...base, ok: false, status: 'unavailable', headline: 'Check not completed', detail: json?.error ?? 'The check could not be run.', proofUrl };
}

export function decide(results: CheckResult[]) {
  const failed = results.filter((r) => !r.ok);
  return { placed: failed.length === 0, reasons: failed.map((r) => r.detail) };
}

/** Order protection: 0.15% of the order value, at least $0.25, at most $25. */
export const protectionFee = (orderUsd: number) => Math.min(25, Math.max(0.25, Math.round(orderUsd * 0.0015 * 100) / 100));

export function envFrom(e: Record<string, string | undefined>): Env | null {
  const gateway = (e.PENNYHOUND_GATEWAY ?? 'https://pennyhound-mainnet.onrender.com').replace(/\/$/, '');
  return e.PENNYHOUND_API_KEY ? { gateway, apiKey: e.PENNYHOUND_API_KEY } : null;
}

/**
 * The procurement agent. Before it places an order with imported lines, it buys three facts through PennyHound,
 * one call at a time, and orders only if all three were delivered as promised (the circuit returned 1):
 *
 *   1. FX live rate, USD → destination currency     (Template B: inside ±5 bps of the quote, on time)
 *   2. Batch certificate for each imported lot       (Template E: exactly the sealed document, on time)
 *   3. Landed cost (duty, VAT, levies) of the import (Template B)
 *
 * A refunded call means the fact cannot be trusted, so the order is blocked and the money is not spent.
 */
import type { Address, CartLine } from './store';
import { lineProduct, lineTotal } from './store';
import { protectedCall, type CallOutcome, type GatewayConfig } from './pennyhound';

export const CURRENCY: Record<Address['country'], string> = { NG: 'NGN', GH: 'GHS', KE: 'KES' };
export const COUNTRY: Record<Address['country'], string> = { NG: 'Nigeria', GH: 'Ghana', KE: 'Kenya' };

export interface CheckResult {
  key: string;
  title: string;
  seller: string;
  state: 'waiting' | 'running' | CallOutcome | 'error';
  summary: string;
  detail?: string;
  callId?: string | null;
  receipt?: string | null;
}

export interface Plan {
  importedUsd: number;
  checks: { key: string; title: string; seller: string; serviceId: string; query: Record<string, string>; read(data: any): string }[];
}

export function plan(cart: CartLine[], address: Address, cfg: GatewayConfig): Plan {
  const imported = cart.filter((l) => lineProduct(l)?.imported && l.lot);
  const importedUsd = Math.round(imported.reduce((s, l) => s + lineTotal(l), 0));
  const cur = CURRENCY[address.country];
  if (!imported.length) return { importedUsd: 0, checks: [] };
  const need = (id: string | undefined, what: string) => {
    if (!id) throw new Error(`This PennyHound gateway has no ${what} service.`);
    return id;
  };
  const p0 = lineProduct(imported[0]);
  return {
    importedUsd,
    checks: [
      {
        key: 'fx',
        title: `Exchange rate USD → ${cur}`,
        seller: 'FX live rate',
        serviceId: need(cfg.services.fxLive, 'FX'),
        query: { pair: `USD${cur}` },
        read: (d) => `1 USD = ${Number(d.rate).toLocaleString('en-US', { maximumFractionDigits: 4 })} ${cur} (${d.source})`,
      },
      ...imported.map((l) => ({
        key: `cert-${l.lot}`,
        title: `Batch certificate, lot ${l.lot}`,
        seller: 'Batch certificate',
        serviceId: need(cfg.services.batchCert, 'certificate'),
        query: { lot: l.lot! },
        read: (d: any) => `${d.standard}, AQL ${d.aql}, tested ${d.tested} by ${d.lab}`,
      })),
      {
        key: 'duty',
        title: `Landed cost, ${p0.imported!.originName} → ${COUNTRY[address.country]}`,
        seller: 'Landed cost',
        serviceId: need(cfg.services.landedCost, 'landed-cost'),
        query: { hs: p0.imported!.hs, origin: p0.imported!.origin, dest: address.country, value: String(importedUsd) },
        read: (d) => `${Number(d.landedCost).toLocaleString('en-US')} ${d.currency} incl. ${d.dutyPct}% duty, ${d.vatPct}% VAT`,
      },
    ],
  };
}

const WHY: Record<string, string> = {
  fx: 'the exchange rate could not be verified',
  cert: 'the batch certificate did not match the sealed quote',
  duty: 'the landed cost could not be verified',
};

export async function run(p: Plan, gateway: string, apiKey: string, onUpdate: (r: CheckResult[]) => void) {
  const results: CheckResult[] = p.checks.map((c) => ({ key: c.key, title: c.title, seller: c.seller, state: 'waiting', summary: 'Waiting' }));
  const push = () => onUpdate(results.map((r) => ({ ...r })));
  push();
  for (const [i, c] of p.checks.entries()) {
    results[i] = { ...results[i], state: 'running', summary: 'Buying through PennyHound…' };
    push();
    try {
      const r = await protectedCall(gateway, apiKey, c.serviceId, c.query);
      results[i] = {
        ...results[i],
        state: r.outcome,
        callId: r.callId,
        receipt: r.receipt,
        summary:
          r.outcome === 'paid'
            ? 'Delivered as promised · circuit returned 1 · seller paid'
            : r.outcome === 'refunded'
              ? 'Broken promise · circuit returned 0 · refunded'
              : r.outcome === 'pending'
                ? 'Still settling'
                : 'Not charged',
        detail: r.outcome === 'paid' ? c.read(r.data) : r.message ?? undefined,
      };
    } catch (e: any) {
      results[i] = { ...results[i], state: 'error', summary: 'Could not reach PennyHound', detail: String(e?.message ?? e) };
    }
    push();
  }
  const failed = results.filter((r) => r.state !== 'paid');
  const reasons = [...new Set(failed.map((r) => WHY[r.key.split('-')[0]] ?? 'a check failed'))];
  return { results, placed: failed.length === 0, reason: reasons.length ? reasons.join('; ') : undefined };
}

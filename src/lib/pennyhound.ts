/**
 * The storefront's link to PennyHound. ClinicCart never holds a private key: its procurement agent uses a
 * PennyHound API key, and PennyHound's account wallet pays each seller through the escrow on X Layer.
 *
 *   GET {gateway}/v1/protected/{serviceId}?…   Authorization: Bearer ck_…
 *     200 → the seller's data; the circuit returned 1 and the seller was paid
 *     502 {outcome: 'refunded'} → the circuit returned 0 and the buyer was refunded
 *     other → not charged (no quote, no balance, …)
 */
export type NetworkId = 'mainnet' | 'testnet' | 'custom';

export const NETWORKS: Record<Exclude<NetworkId, 'custom'>, { label: string; gateway: string; chain: string }> = {
  mainnet: { label: 'X Layer mainnet', gateway: 'https://pennyhound-mainnet.onrender.com', chain: 'X Layer mainnet (chain 196) · USDC' },
  testnet: { label: 'X Layer testnet', gateway: 'https://penny-hound.onrender.com', chain: 'X Layer testnet (chain 1952) · test USD' },
};

export interface AgentSettings {
  network: NetworkId;
  customGateway: string;
  keys: Partial<Record<NetworkId, string>>;
}

const KEY = 'cc.agent';
export function loadSettings(): AgentSettings {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (s && s.network) return { customGateway: 'http://localhost:8787', keys: {}, ...s };
  } catch {
    /* fall through */
  }
  return { network: 'testnet', customGateway: 'http://localhost:8787', keys: {} };
}
export const saveSettings = (s: AgentSettings) => localStorage.setItem(KEY, JSON.stringify(s));

export const gatewayOf = (s: AgentSettings) => (s.network === 'custom' ? s.customGateway.replace(/\/$/, '') : NETWORKS[s.network].gateway);
export const networkLabel = (s: AgentSettings) => (s.network === 'custom' ? `Custom gateway (${s.customGateway})` : NETWORKS[s.network].label);

export interface GatewayConfig {
  chainId: number;
  testToken: boolean;
  token: { symbol: string; decimals: number };
  services: { fxLive?: string; batchCert?: string; landedCost?: string };
  settlementFlow?: string;
}

export async function getConfig(gateway: string): Promise<GatewayConfig> {
  const r = await fetch(`${gateway}/v1/config`, { signal: AbortSignal.timeout(60_000) });
  if (!r.ok) throw new Error(`PennyHound answered ${r.status}`);
  const c = await r.json();
  return {
    chainId: c.chainId,
    testToken: !!c.testToken,
    token: { symbol: c.token?.symbol ?? 'USD', decimals: c.token?.decimals ?? 6 },
    services: c.demo?.services ?? {},
    settlementFlow: c.settlementFlow,
  };
}

/** Test networks only: a new PennyHound account with test credit. */
export async function createTestAccount(gateway: string, name: string): Promise<string> {
  const r = await fetch(`${gateway}/v1/accounts`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.apiKey) throw new Error(j.error ?? `PennyHound answered ${r.status}`);
  return j.apiKey;
}

export interface Me {
  account: { name: string; wallet: string; keyPrefix: string };
  balance: string;
  available: string;
  token: { symbol: string; decimals: number };
  network: { chainId: number; name: string; escrow: string };
}

export async function getMe(gateway: string, apiKey: string): Promise<Me> {
  const r = await fetch(`${gateway}/v1/me`, { headers: { authorization: `Bearer ${apiKey}` }, signal: AbortSignal.timeout(60_000) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error ?? `PennyHound answered ${r.status}`);
  return j as Me;
}

export const units = (raw: string, decimals: number) => Number(BigInt(raw)) / 10 ** decimals;

export type CallOutcome = 'paid' | 'refunded' | 'not-charged' | 'pending';

export interface ProtectedResult {
  outcome: CallOutcome;
  status: number;
  data: any;
  message: string | null;
  callId: string | null;
  receipt: string | null;
}

export async function protectedCall(gateway: string, apiKey: string, serviceId: string, query: Record<string, string>): Promise<ProtectedResult> {
  const qs = new URLSearchParams(query).toString();
  const r = await fetch(`${gateway}/v1/protected/${serviceId}?${qs}`, { headers: { authorization: `Bearer ${apiKey}` }, signal: AbortSignal.timeout(120_000) });
  const text = await r.text();
  let json: any = null;
  try {
    json = JSON.parse(text);
  } catch {
    /* raw */
  }
  const outcome = (r.headers.get('x-pennyhound-outcome') as CallOutcome | null) ?? json?.outcome ?? (r.ok ? 'paid' : 'not-charged');
  return {
    outcome,
    status: r.status,
    data: r.ok ? json : null,
    message: r.ok ? null : json?.error ?? text.slice(0, 200),
    callId: r.headers.get('x-pennyhound-call-id') ?? json?.callId ?? null,
    receipt: r.headers.get('x-pennyhound-receipt') ?? json?.receipt ?? null,
  };
}

/** PennyHound Protected Checkout: 15 bps of the order value, at least $0.25, at most $25. */
export const protectionFee = (orderUsd: number) => Math.min(25, Math.max(0.25, orderUsd * 0.0015));

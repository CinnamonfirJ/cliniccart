import { useEffect, useState } from 'react';
import {
  NETWORKS,
  createTestAccount,
  gatewayOf,
  getConfig,
  getMe,
  loadSettings,
  networkLabel,
  saveSettings,
  units,
  type AgentSettings,
  type GatewayConfig,
  type Me,
  type NetworkId,
} from '../lib/pennyhound';

export function AgentPage() {
  const [s, setS] = useState<AgentSettings>(loadSettings);
  const [cfg, setCfg] = useState<GatewayConfig | null>(null);
  const [me, setMe] = useState<Me | null>(null);
  const [err, setErr] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState('');
  const gw = gatewayOf(s);
  const key = s.keys[s.network];

  const update = (next: AgentSettings) => {
    setS(next);
    saveSettings(next);
  };

  useEffect(() => {
    let live = true;
    setCfg(null);
    setMe(null);
    setErr(undefined);
    getConfig(gw)
      .then(async (c) => {
        if (!live) return;
        setCfg(c);
        if (key) setMe(await getMe(gw, key));
      })
      .catch((e) => live && setErr(String(e?.message ?? e)));
    return () => {
      live = false;
    };
  }, [gw, key]);

  async function createKey() {
    setBusy(true);
    setErr(undefined);
    try {
      const k = await createTestAccount(gw, 'ClinicCart procurement agent');
      update({ ...s, keys: { ...s.keys, [s.network]: k } });
    } catch (e: any) {
      setErr(String(e?.message ?? e));
    } finally {
      setBusy(false);
    }
  }

  const missing = cfg ? (['fxLive', 'batchCert', 'landedCost'] as const).filter((k) => !cfg.services[k]) : [];

  return (
    <div className="wrap section" style={{ maxWidth: 900 }}>
      <span className="eyebrow">Procurement agent</span>
      <h1 style={{ marginTop: 8 }}>Agent settings</h1>
      <p className="muted" style={{ marginTop: 8 }}>
        The agent pays for its pre-order checks with a PennyHound API key. PennyHound's account wallet pays each data seller through its escrow on X Layer, so ClinicCart never holds a private key. The key is
        stored in this browser only.
      </p>

      <div className="card pad stack" style={{ gap: 14, marginTop: 24 }}>
        <h3>Network</h3>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
          {(['testnet', 'mainnet', 'custom'] as NetworkId[]).map((n) => (
            <label key={n} className={`radio-card ${s.network === n ? 'on' : ''}`}>
              <input type="radio" name="network" checked={s.network === n} onChange={() => update({ ...s, network: n })} />
              <span>
                <b className="small">{n === 'custom' ? 'Custom gateway' : NETWORKS[n].label}</b>
                <div className="tiny muted">{n === 'custom' ? 'e.g. a local PennyHound' : NETWORKS[n].chain}</div>
              </span>
            </label>
          ))}
        </div>
        {s.network === 'custom' && (
          <label className="field">
            Gateway URL
            <input value={s.customGateway} onChange={(e) => update({ ...s, customGateway: e.target.value })} />
          </label>
        )}
        <div className="small">
          {err ? (
            <span className="pill refund">Can't reach {gw}: {err}</span>
          ) : cfg ? (
            <span className="row" style={{ flexWrap: 'wrap', gap: 8 }}>
              <span className="pill pay">Connected</span>
              <span className="muted">
                chain {cfg.chainId} · {cfg.token.symbol} · settlement {cfg.settlementFlow ?? 'pot (older gateway)'}
              </span>
              {missing.length > 0 && <span className="pill warn">This gateway does not offer: {missing.join(', ')}</span>}
            </span>
          ) : (
            <span className="muted">Connecting to {gw}… (a free Render service can take up to a minute to wake)</span>
          )}
        </div>
      </div>

      <div className="card pad stack" style={{ gap: 14, marginTop: 20 }}>
        <div className="row between">
          <h3>PennyHound API key · {networkLabel(s)}</h3>
          {key && (
            <button className="btn btn-ghost btn-sm" onClick={() => update({ ...s, keys: { ...s.keys, [s.network]: undefined } })}>
              Forget key
            </button>
          )}
        </div>
        {key ? (
          me ? (
            <div className="stack" style={{ gap: 6 }}>
              <div className="sum-row">
                <span>Account</span>
                <span>
                  {me.account.name} · <span className="mono">{me.account.keyPrefix}…</span>
                </span>
              </div>
              <div className="sum-row">
                <span>Paying wallet</span>
                <span className="mono">{me.account.wallet}</span>
              </div>
              <div className="sum-row">
                <span>Escrow balance</span>
                <b>
                  {units(me.available, me.token.decimals).toFixed(2)} {me.token.symbol}
                </b>
              </div>
              {units(me.available, me.token.decimals) < 0.05 && (
                <div className="alert warn">
                  The agent needs at least 0.05 {me.token.symbol} (five checks). Add funds to this account from the PennyHound dashboard at{' '}
                  <a className="link" href={gw} target="_blank" rel="noreferrer">
                    {gw}
                  </a>
                  .
                </div>
              )}
            </div>
          ) : (
            <span className="muted small">Checking the key…</span>
          )
        ) : (
          <div className="stack" style={{ gap: 12 }}>
            {cfg?.testToken && (
              <div className="row" style={{ flexWrap: 'wrap' }}>
                <button className="btn btn-primary" onClick={createKey} disabled={busy}>
                  {busy ? 'Creating…' : 'Create a test account for the agent'}
                </button>
                <span className="small muted">Free test credit on this network.</span>
              </div>
            )}
            <form
              className="row"
              onSubmit={(e) => {
                e.preventDefault();
                if (draft.trim()) update({ ...s, keys: { ...s.keys, [s.network]: draft.trim() } });
                setDraft('');
              }}
            >
              <input type="password" className="select" style={{ flex: 1, height: 44 }} placeholder="Paste a PennyHound API key (ck_…)" value={draft} onChange={(e) => setDraft(e.target.value)} aria-label="PennyHound API key" />
              <button className="btn btn-ghost">Save key</button>
            </form>
            {s.network === 'mainnet' && <p className="tiny muted">Mainnet spends real USDC: create the account and fund it in the PennyHound dashboard, then paste its API key here.</p>}
          </div>
        )}
      </div>

      <div className="card pad stack" style={{ gap: 10, marginTop: 20 }}>
        <h3>What the agent checks</h3>
        <table className="specs">
          <tbody>
            <tr>
              <td>Exchange rate</td>
              <td>USD into the delivery country's currency, within ±5 bps of the quote</td>
            </tr>
            <tr>
              <td>Batch certificate</td>
              <td>The exact certificate document sealed when the seller quoted, for each imported lot</td>
            </tr>
            <tr>
              <td>Landed cost</td>
              <td>Duty, VAT and levies for the import, within the quoted band</td>
            </tr>
            <tr>
              <td>Rule</td>
              <td>Order only if every check returned 1; otherwise block and spend nothing</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

import type { CheckResult } from '../lib/agent';
import { money } from '../lib/store';

const MARK: Record<CheckResult['state'], string> = { waiting: '·', running: '', paid: '✓', refunded: '↩', 'not-charged': '–', pending: '…', error: '!' };

export const verifyUrl = (receipt: string | null | undefined, callId: string | null | undefined) =>
  receipt && callId ? receipt.replace(/#\/receipt\/.*$/, `#/verify?call=${callId}`) : null;

export function AgentPanel({
  results,
  decision,
  orderValue,
  network,
  reason,
}: {
  results: CheckResult[];
  decision: 'running' | 'placed' | 'blocked' | null;
  orderValue: number;
  network: string;
  reason?: string;
}) {
  const cost = results.filter((r) => r.state === 'paid').length * 0.01;
  return (
    <section className="card agent" aria-live="polite" aria-label="Procurement agent">
      <div className="agent-head">
        <div>
          <div style={{ fontWeight: 700 }}>Procurement agent · pre-order checks</div>
          <div className="tiny muted">Each fact is bought through PennyHound on {network}. An on-chain circuit decides every payment.</div>
        </div>
        <span className="pill" style={{ background: 'rgba(255,255,255,0.1)', color: '#fff' }}>
          {money(orderValue)} at stake
        </span>
      </div>
      <div className="checks">
        {results.map((r) => (
          <div key={r.key} className={`chk ${r.state}`}>
            <span className="chk-mark" aria-hidden>
              {r.state === 'running' ? <span className="spin" /> : MARK[r.state]}
            </span>
            <div>
              <div className="chk-title">{r.title}</div>
              <div className="chk-sum">{r.summary}</div>
              {r.detail && <div className="tiny muted" style={{ marginTop: 3 }}>{r.detail}</div>}
            </div>
            <div className="stack" style={{ gap: 4, justifyItems: 'end' }}>
              <span className="tiny muted">{r.seller} · $0.01</span>
              {r.receipt && (
                <div className="chk-links">
                  <a href={r.receipt} target="_blank" rel="noreferrer">
                    Receipt
                  </a>
                  {verifyUrl(r.receipt, r.callId) && (
                    <a href={verifyUrl(r.receipt, r.callId)!} target="_blank" rel="noreferrer">
                      Verify on-chain
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
      {decision && decision !== 'running' && (
        <div className={`decision ${decision}`} role="status">
          <span className="decision-big">{decision === 'placed' ? 'ORDER PLACED' : 'ORDER BLOCKED'}</span>
          <span className="small">
            {decision === 'placed'
              ? `All checks delivered as promised. ${money(cost)} of data, sellers paid.`
              : `${reason ? reason.charAt(0).toUpperCase() + reason.slice(1) : 'A check failed'}. ${money(orderValue)} not spent; failed checks were refunded.`}
          </span>
        </div>
      )}
    </section>
  );
}

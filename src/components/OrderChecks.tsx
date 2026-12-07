import type { CheckResult } from '../lib/checks';
import { money } from '../lib/store';

export type Running = { key: string; title: string; state: 'waiting' | 'running' } | (CheckResult & { state: 'done' });

const ICON = { passed: '✓', failed: '!', unavailable: '–' } as const;

/** The checkout's "safety checks" panel: one row per check, filled in as each result arrives. */
export function OrderChecks({ rows, decision, orderValue, reasons }: { rows: Running[]; decision: 'checking' | 'placed' | 'blocked'; orderValue: number; reasons?: string[] }) {
  return (
    <section className="card checks-card" aria-live="polite" aria-label="Order safety checks">
      <div className="checks-head">
        <div>
          <div style={{ fontWeight: 700 }}>Order safety checks</div>
          <div className="tiny muted">Before we confirm a factory-direct order, we verify it with independent sources.</div>
        </div>
        <span className="tiny muted">{money(orderValue)} order</span>
      </div>
      {rows.map((r) => {
        const cls = r.state === 'done' ? r.status : r.state;
        return (
          <div key={r.key} className={`chk ${cls}`}>
            <span className="chk-mark" aria-hidden>
              {r.state === 'running' ? <span className="spin" /> : r.state === 'done' ? ICON[r.status] : ''}
            </span>
            <div>
              <div className="chk-title">{r.title}</div>
              {r.state === 'done' ? (
                <>
                  <div className="chk-sum">{r.headline}</div>
                  <div className="small muted" style={{ marginTop: 2 }}>
                    {r.detail}
                  </div>
                </>
              ) : (
                <div className="chk-sum muted">{r.state === 'running' ? 'Checking…' : 'Waiting'}</div>
              )}
            </div>
            {r.state === 'done' && r.proofUrl && (
              <a className="tiny link" href={r.proofUrl} target="_blank" rel="noreferrer">
                Record
              </a>
            )}
          </div>
        );
      })}
      {decision !== 'checking' && (
        <div className={`decision ${decision}`} role="status">
          <span className="decision-icon" aria-hidden>
            {decision === 'placed' ? '✓' : '✕'}
          </span>
          <div>
            <div className="decision-big">{decision === 'placed' ? 'Order confirmed' : 'We stopped this order'}</div>
            <div className="small">
              {decision === 'placed'
                ? 'Every check passed, so we placed your order.'
                : `${reasons?.[0] ?? 'A check could not be completed.'} Your ${money(orderValue)} order was not placed and you have not been charged.`}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

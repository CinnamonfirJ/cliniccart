import { Link } from 'react-router-dom';

export function About() {
  return (
    <div className="wrap section" style={{ maxWidth: 820 }}>
      <span className="eyebrow">How ordering works</span>
      <h1 style={{ marginTop: 8 }}>Factory-direct prices, without the guesswork</h1>
      <div className="stack" style={{ gap: 16, marginTop: 20 }}>
        <p>
          Some of our products ship straight from the manufacturer. That keeps prices low, but three things decide whether an import is a good order: the quality certificate for the exact batch, today's
          exchange rate into your currency, and the duties and taxes you'll pay at the border. A wrong answer on any of them can cost far more than the order saves.
        </p>
        <h2 id="checks" style={{ marginTop: 8 }}>Order safety checks</h2>
        <p>Before we confirm a factory-direct order, we check all three with independent sources:</p>
        <div className="card pad stack" style={{ gap: 12 }}>
          {[
            ['Quality certificate', "The certificate for your batch must match the one the manufacturer registered. A mismatch can mean a counterfeit or relabelled batch."],
            ['Exchange rate', "We confirm today's market rate so your order is priced correctly in your currency."],
            ['Import duties and taxes', 'We confirm the duty, VAT and levies for your delivery country, so there are no surprises at customs.'],
          ].map(([t, d]) => (
            <div key={t} className="row" style={{ alignItems: 'flex-start' }}>
              <span className="pill pay">✓</span>
              <span>
                <b>{t}.</b> {d}
              </span>
            </div>
          ))}
        </div>
        <p>
          If every check passes, we place your order. If any check fails, or a source doesn't answer, we stop the order and you aren't charged. You can pick another batch or delivery address and try
          again.
        </p>
        <h2 style={{ marginTop: 8 }}>Order protection</h2>
        <p>
          Factory-direct orders carry an order protection charge of 0.15% of the order value (at least $0.25, at most $25), which pays for the checks. On a $1,900 order that's $2.85. We pay the checking
          services only when they deliver accurate, on-time answers; our order-protection partner, PennyHound, refunds us automatically when they don't.
        </p>
        <div className="row" style={{ marginTop: 8 }}>
          <Link to="/product/nitrile-exam-m" className="btn btn-primary">
            Shop nitrile gloves
          </Link>
          <Link to="/assistant" className="btn btn-ghost">
            Order with an AI assistant
          </Link>
        </div>
      </div>
    </div>
  );
}

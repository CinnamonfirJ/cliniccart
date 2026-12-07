import { Link } from 'react-router-dom';

export function About() {
  return (
    <div className="wrap section" style={{ maxWidth: 820 }}>
      <span className="eyebrow">How ordering works</span>
      <h1 style={{ marginTop: 8 }}>Imported orders are checked before they are placed</h1>
      <div className="stack" style={{ gap: 16, marginTop: 20 }}>
        <p>
          Direct-import products ship from the manufacturer, so three facts decide whether the order is safe: today's exchange rate into your currency, the certificate of analysis for the exact lot, and the
          landed cost after duty, VAT and levies. Getting any of them wrong can cost far more than the data did.
        </p>
        <p>
          ClinicCart's procurement agent buys each fact from an independent data seller through <b>PennyHound</b>. PennyHound holds each one-cent payment in escrow on X Layer and settles it with an on-chain
          circuit that checks the delivery against what the seller promised when it quoted:
        </p>
        <div className="card pad stack" style={{ gap: 10 }}>
          <div className="row" style={{ alignItems: 'flex-start' }}>
            <span className="pill pay">1</span>
            <span>Delivered as promised (the sealed document, or a value inside the quoted band, on time): the seller is paid.</span>
          </div>
          <div className="row" style={{ alignItems: 'flex-start' }}>
            <span className="pill refund">0</span>
            <span>Wrong, late or missing: the agent is refunded in the same transaction, and the seller's bond pays a penalty when one is posted.</span>
          </div>
        </div>
        <p>The agent places the order only when every check returned 1. Otherwise the order is blocked and nothing is spent on it.</p>
        <p className="small muted">
          Protected Checkout is priced at 15 basis points of the order value (minimum $0.25, maximum $25). That figure is shown for illustration; this demo takes no payment.
        </p>
        <h2 id="demo" style={{ marginTop: 16 }}>About this demo</h2>
        <p>
          ClinicCart is not a real shop. Products, brands, lots and companies are fictional, there is no sign-in and no payment, and nothing ships. The PennyHound calls are real: they settle on X Layer
          testnet or mainnet, depending on the agent settings, and every receipt links to the chain.
        </p>
        <p>
          The data sellers are PennyHound demo sellers with two scripted faults, labelled in their responses: lot <span className="mono">NTR-2611-C</span> ships a certificate that differs from the sealed
          one, and the tariff engine for Ghana drops the connection after payment.
        </p>
        <div className="row" style={{ marginTop: 8 }}>
          <Link to="/agent" className="btn btn-primary">
            Set up the agent
          </Link>
          <Link to="/product/nitrile-exam-m" className="btn btn-ghost">
            Try an order
          </Link>
        </div>
      </div>
    </div>
  );
}

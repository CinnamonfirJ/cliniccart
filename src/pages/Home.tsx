import { Link } from 'react-router-dom';
import { CATEGORIES, PRODUCTS } from '../data/products';
import { ProductArt } from '../components/ProductArt';
import { ProductCard } from '../components/ProductCard';

const CAT_ART = { gloves: 'glove', masks: 'mask', syringes: 'syringe', 'wound-care': 'bandage', diagnostics: 'test', disinfection: 'bottle' } as const;

export function Home() {
  const featured = PRODUCTS.filter((p) => p.badge || p.imported).concat(PRODUCTS.filter((p) => !p.badge && !p.imported)).slice(0, 8);
  const hero = PRODUCTS.find((p) => p.id === 'nitrile-exam-m')!;
  return (
    <>
      <section className="hero">
        <div className="wrap hero-in">
          <div>
            <span className="eyebrow">Medical supplies for clinics and pharmacies</span>
            <h1 style={{ marginTop: 10 }}>Restock the essentials. Every imported batch checked before you order.</h1>
            <p className="lead">
              Gloves, masks, syringes and diagnostics at trade prices. Direct-import orders go through our procurement agent, which verifies the exchange rate, the batch certificate and the landed cost before an
              order is placed.
            </p>
            <div className="row" style={{ marginTop: 24 }}>
              <Link to={`/product/${hero.id}`} className="btn btn-primary">
                Shop nitrile gloves
              </Link>
              <Link to="/about" className="btn btn-ghost">
                How ordering works
              </Link>
            </div>
            <div className="trust">
              <div>
                <b>Batch certificates</b>checked per lot
              </div>
              <div>
                <b>Landed cost</b>duty and VAT up front
              </div>
              <div>
                <b>Live FX</b>priced in your currency
              </div>
              <div>
                <b>Net-30 invoicing</b>for registered clinics
              </div>
            </div>
          </div>
          <div className="hero-art" aria-hidden>
            {['nitrile-exam-m', 'surgical-mask', 'syringe-5ml', 'malaria-rdt'].map((id) => {
              const p = PRODUCTS.find((x) => x.id === id)!;
              return (
                <div key={id} style={{ background: 'var(--bg)', borderRadius: 14, display: 'grid', placeItems: 'center', padding: 8 }}>
                  <ProductArt art={p.art} size={150} />
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <h2>Shop by category</h2>
            <Link to="/shop" className="small link">
              View all products
            </Link>
          </div>
          <div className="grid cats">
            {CATEGORIES.map((c) => (
              <Link key={c.id} to={`/shop/${c.id}`} className="card cat">
                <div className="cat-art">
                  <ProductArt art={{ shape: CAT_ART[c.id], tint: '#0f6e6e' }} size={84} />
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{c.name}</div>
                  <div className="tiny muted">{c.blurb}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="section-head">
            <h2>Popular with pharmacies</h2>
          </div>
          <div className="grid products">
            {featured.map((p) => (
              <ProductCard key={p.id} p={p} />
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="card pad row" style={{ gap: 24, alignItems: 'flex-start' }}>
            <div style={{ flex: 1 }} className="stack">
              <span className="eyebrow">Procurement agent</span>
              <h2>A one-cent check before a nineteen-hundred-dollar order</h2>
              <p className="muted">
                Before a direct-import order is placed, our agent buys three facts from independent data sellers through PennyHound. Each payment is held in escrow on X Layer, and an on-chain circuit decides
                whether the seller delivered what it promised. A wrong or missing fact is refunded, and the order is blocked instead of placed.
              </p>
            </div>
            <Link to="/agent" className="btn btn-ghost">
              Set up the agent
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

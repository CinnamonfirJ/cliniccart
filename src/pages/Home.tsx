import { Link } from 'react-router-dom';
import { CATEGORIES, PRODUCTS, imageOf } from '../data/products';
import { ProductCard } from '../components/ProductCard';

const CAT_IMG: Record<string, string> = {
  gloves: 'nitrile-exam-m',
  masks: 'surgical-mask',
  syringes: 'syringe-5ml',
  'wound-care': 'gauze',
  diagnostics: 'oximeter',
  disinfection: 'hand-rub',
};

export function Home() {
  const featured = [...PRODUCTS].sort((a, b) => Number(!!b.badge || !!b.imported) - Number(!!a.badge || !!a.imported) || b.reviews - a.reviews).slice(0, 8);
  return (
    <>
      <section className="hero">
        <div className="wrap hero-in">
          <div>
            <span className="eyebrow">Medical supplies for clinics and pharmacies</span>
            <h1 style={{ marginTop: 10 }}>Restock the essentials, with every factory-direct order checked first.</h1>
            <p className="lead">
              Gloves, masks, syringes and diagnostics at trade prices. When you order straight from the manufacturer, we confirm the batch certificate, today's exchange rate and your import duties before
              anything is placed. If something doesn't add up, we stop the order.
            </p>
            <div className="row" style={{ marginTop: 24 }}>
              <Link to="/product/nitrile-exam-m" className="btn btn-primary">
                Shop nitrile gloves
              </Link>
              <Link to="/about" className="btn btn-ghost">
                How ordering works
              </Link>
            </div>
            <div className="trust">
              <div>
                <b>Batch certificates</b>checked for every lot
              </div>
              <div>
                <b>No surprise costs</b>duties and VAT confirmed
              </div>
              <div>
                <b>Local currency</b>live exchange rates
              </div>
              <div>
                <b>Net-30 invoicing</b>for registered clinics
              </div>
            </div>
          </div>
          <div className="hero-art">
            {['nitrile-exam-m', 'surgical-mask', 'syringe-5ml', 'malaria-rdt'].map((id) => (
              <img key={id} src={imageOf({ id })} alt="" width={260} height={260} />
            ))}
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
                  <img src={imageOf({ id: CAT_IMG[c.id] })} alt="" width={110} height={110} />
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
        <div className="wrap grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
          {[
            ['1', 'Choose your batch', 'Factory-direct products list each manufacturing batch, so you know exactly what you are buying.'],
            ['2', 'We check before we order', "We confirm the batch's quality certificate, today's exchange rate and your import duties with independent sources."],
            ['3', 'Confirmed, or stopped', "If every check passes, your order is placed. If not, we stop it and you aren't charged."],
          ].map(([n, t, d]) => (
            <div key={n} className="card pad stack" style={{ gap: 8 }}>
              <span className="step-n">{n}</span>
              <h3>{t}</h3>
              <p className="small muted">{d}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

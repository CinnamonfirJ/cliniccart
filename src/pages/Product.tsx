import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CATEGORIES, PRODUCTS, productById } from '../data/products';
import { ProductArt } from '../components/ProductArt';
import { ProductCard } from '../components/ProductCard';
import { Qty } from '../components/Qty';
import { Stars } from '../components/Stars';
import { money, useStore } from '../lib/store';

const REVIEWS = [
  { who: 'Pharmacist, Ikeja', stars: 5, text: 'Consistent sizing and they do not tear when gloving quickly. We reorder monthly.' },
  { who: 'Clinic manager, Accra', stars: 4, text: 'Good grip. Delivery took a little longer than quoted, but the certificate was in the box.' },
  { who: 'Lab technician, Nairobi', stars: 5, text: 'Fine for routine bench work and specimen handling.' },
];

export function ProductPage() {
  const { id } = useParams();
  const p = productById(id ?? '');
  const { add } = useStore();
  const nav = useNavigate();
  const [lot, setLot] = useState(p?.imported?.lots[0].lot);
  const [qty, setQty] = useState(p?.imported ? 200 : 10);
  const [tab, setTab] = useState<'details' | 'specs' | 'reviews'>('details');
  const [added, setAdded] = useState(false);
  if (!p) return <div className="wrap section"><h1>Product not found</h1></div>;
  const cat = CATEGORIES.find((c) => c.id === p.category)!;
  const chosen = p.imported?.lots.find((l) => l.lot === lot);
  const related = PRODUCTS.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4);

  const addToCart = (go: boolean) => {
    add({ productId: p.id, lot: chosen?.lot, size: chosen?.size, qty });
    if (go) nav('/cart');
    else setAdded(true);
  };

  return (
    <div className="wrap">
      <div className="crumbs">
        <Link to="/">Home</Link> / <Link to={`/shop/${cat.id}`}>{cat.name}</Link> / <span>{p.name}</span>
      </div>
      <div className="pdp">
        <div>
          <div className="card pdp-art">
            <ProductArt art={p.art} size={330} label={chosen?.lot} />
          </div>
          <div className="pdp-thumbs" aria-hidden>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} style={{ opacity: i ? 0.7 : 1 }}>
                <ProductArt art={p.art} size={70} />
              </div>
            ))}
          </div>
        </div>

        <div className="stack" style={{ gap: 16, alignContent: 'start' }}>
          <span className="small muted">{p.brand}</span>
          <h1 style={{ fontSize: 28 }}>{p.name}</h1>
          <span className="row small">
            <Stars value={p.rating} /> {p.rating} · {p.reviews} reviews
          </span>
          <div className="price" style={{ fontSize: 26 }}>
            {money(p.price)} <span className="unit">/ {p.unit}</span>
          </div>
          <p className="muted">{p.blurb}</p>

          {p.imported && (
            <div className="stack" style={{ gap: 8 }}>
              <div className="row between">
                <b className="small">Size and batch</b>
                <span className="tiny muted">Ships direct from {p.imported.originName}</span>
              </div>
              <div className="opt-list" role="radiogroup" aria-label="Batch">
                {p.imported.lots.map((l) => (
                  <button key={l.lot} type="button" role="radio" aria-checked={lot === l.lot} className={`opt ${lot === l.lot ? 'on' : ''}`} onClick={() => setLot(l.lot)}>
                    <span>
                      <b>Size {l.size}</b> <span className="mono muted">· lot {l.lot}</span>
                      <div className="tiny muted">Made {l.made}</div>
                    </span>
                    <span className="tiny muted">{l.stock.toLocaleString()} boxes</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="row">
            <Qty value={qty} onChange={setQty} />
            <span className="small muted">
              {qty} × {money(p.price)} = <b style={{ color: 'var(--ink)' }}>{money(qty * p.price)}</b>
            </span>
          </div>
          <div className="row">
            <button className="btn btn-primary" onClick={() => addToCart(false)}>
              Add to cart
            </button>
            <button className="btn btn-ghost" onClick={() => addToCart(true)}>
              Buy now
            </button>
            {added && (
              <span className="small" role="status">
                Added. <Link to="/cart" className="link">View cart</Link>
              </span>
            )}
          </div>

          {p.imported ? (
            <div className="notice">
              <span aria-hidden>🛡</span>
              <span>
                <b>Checked before you are charged.</b> For direct imports our procurement agent buys the live exchange rate, this lot's certificate of analysis and the landed cost through PennyHound. If any
                of them is wrong or missing, the order is blocked and nothing is spent.
              </span>
            </div>
          ) : (
            <div className="notice" style={{ background: 'var(--bg)', borderColor: 'var(--line)', color: 'var(--ink-2)' }}>
              In stock at our Lagos warehouse ({p.stock.toLocaleString()} units). Dispatched within one working day.
            </div>
          )}
        </div>
      </div>

      <div className="card pad" style={{ marginBottom: 32 }}>
        <div className="tabs" role="tablist">
          {(['details', 'specs', 'reviews'] as const).map((t) => (
            <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>
              {t === 'details' ? 'Description' : t === 'specs' ? 'Specifications' : `Reviews (${p.reviews})`}
            </button>
          ))}
        </div>
        {tab === 'details' && <p style={{ maxWidth: 760 }}>{p.description}</p>}
        {tab === 'specs' && (
          <table className="specs" style={{ maxWidth: 560 }}>
            <tbody>
              {p.specs.map(([k, v]) => (
                <tr key={k}>
                  <td>{k}</td>
                  <td>{v}</td>
                </tr>
              ))}
              {p.imported && (
                <tr>
                  <td>HS code</td>
                  <td className="mono">{p.imported.hs}</td>
                </tr>
              )}
            </tbody>
          </table>
        )}
        {tab === 'reviews' && (
          <div>
            {REVIEWS.map((r) => (
              <div key={r.who} className="review">
                <Stars value={r.stars} />
                <span>{r.text}</span>
                <span className="tiny muted">{r.who} · sample review</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {related.length > 0 && (
        <section style={{ paddingBottom: 40 }}>
          <h2 style={{ marginBottom: 16 }}>More in {cat.name.toLowerCase()}</h2>
          <div className="grid products">
            {related.map((r) => (
              <ProductCard key={r.id} p={r} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

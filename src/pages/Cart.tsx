import { Link } from 'react-router-dom';
import { imageOf } from '../data/products';
import { Qty } from '../components/Qty';
import { lineProduct, lineTotal, money, useStore } from '../lib/store';
import { protectionFee } from '../lib/checks';

export function Cart() {
  const { cart, setQty, remove, subtotal } = useStore();
  const imported = cart.some((l) => lineProduct(l)?.imported);
  if (!cart.length)
    return (
      <div className="wrap section stack" style={{ justifyItems: 'start' }}>
        <h1>Your cart is empty</h1>
        <p className="muted">Browse gloves, masks and diagnostics to restock your clinic.</p>
        <Link to="/shop" className="btn btn-primary">
          Start shopping
        </Link>
      </div>
    );
  return (
    <div className="wrap">
      <h1 style={{ marginTop: 28 }}>Cart</h1>
      <div className="two">
        <div className="card pad" style={{ paddingTop: 4, paddingBottom: 4 }}>
          {cart.map((l, i) => {
            const p = lineProduct(l);
            return (
              <div key={`${l.productId}-${l.lot}`} className="line" style={i === cart.length - 1 ? { borderBottom: 0 } : undefined}>
                <Link to={`/product/${p.id}`} className="line-art">
                  <img src={imageOf(p)} alt="" width={76} height={76} />
                </Link>
                <div className="stack" style={{ gap: 4 }}>
                  <Link to={`/product/${p.id}`} style={{ fontWeight: 600 }}>
                    {p.name}
                  </Link>
                  <span className="tiny muted">
                    {p.brand} · {money(p.price)} / {p.unit}
                    {l.lot && (
                      <>
                        {' '}
                        · size {l.size} · <span className="mono">lot {l.lot}</span>
                      </>
                    )}
                  </span>
                  {p.imported && <span className="pill neutral" style={{ justifySelf: 'start' }}>Factory direct · checked before ordering</span>}
                  <button className="tiny link" style={{ background: 'none', border: 0, padding: 0, justifySelf: 'start' }} onClick={() => remove(i)}>
                    Remove
                  </button>
                </div>
                <Qty value={l.qty} onChange={(n) => setQty(i, n)} />
                <b style={{ minWidth: 96, textAlign: 'right' }}>{money(lineTotal(l))}</b>
              </div>
            );
          })}
        </div>
        <aside className="card pad">
          <h3>Order summary</h3>
          <div style={{ marginTop: 12 }}>
            <div className="sum-row">
              <span>Subtotal</span>
              <span>{money(subtotal)}</span>
            </div>
            <div className="sum-row muted">
              <span>Shipping, duty and VAT</span>
              <span>at checkout</span>
            </div>
            {imported && (
              <div className="sum-row">
                <span>Order protection</span>
                <span>{money(protectionFee(subtotal))}</span>
              </div>
            )}
            <div className="sum-row sum-total">
              <span>Total</span>
              <span>{money(subtotal + (imported ? protectionFee(subtotal) : 0))}</span>
            </div>
          </div>
          <Link to="/checkout" className="btn btn-primary btn-block" style={{ marginTop: 16 }}>
            Checkout
          </Link>
          {imported && <p className="tiny muted" style={{ marginTop: 12 }}>Order protection is 0.15% of your order (at least $0.25, at most $25). It covers the safety checks on factory-direct items. Import duties are confirmed at checkout.</p>}
        </aside>
      </div>
    </div>
  );
}

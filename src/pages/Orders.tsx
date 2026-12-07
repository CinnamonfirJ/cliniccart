import { Link, useParams } from 'react-router-dom';
import { OrderChecks } from '../components/OrderChecks';
import { COUNTRY } from '../lib/checks';
import { lineProduct, lineTotal, money, useStore } from '../lib/store';

const when = (t: number) => new Date(t).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });

export function Orders() {
  const { orders } = useStore();
  return (
    <div className="wrap section">
      <h1>Orders</h1>
      <p className="muted" style={{ marginTop: 6 }}>Your confirmed orders, and any we stopped because a safety check failed.</p>
      <div className="card" style={{ marginTop: 20, overflow: 'hidden' }}>
        {orders.length ? (
          <table className="table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Date</th>
                <th>Ship to</th>
                <th>Checks</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>
                    <Link to={`/order/${o.id}`} className="link mono">
                      {o.id}
                    </Link>
                  </td>
                  <td className="small">{when(o.createdAt)}</td>
                  <td className="small">{o.address.city}, {COUNTRY[o.address.country]}</td>
                  <td className="small">{o.checks.length ? `${o.checks.filter((c) => c.ok).length} of ${o.checks.length} passed` : 'Not needed'}</td>
                  <td>{money(o.subtotal)}</td>
                  <td>
                    <span className={`pill ${o.status === 'placed' ? 'pay' : 'refund'}`}>{o.status === 'placed' ? 'Confirmed' : 'Stopped'}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="pad muted">No orders yet.</div>
        )}
      </div>
    </div>
  );
}

export function OrderPage() {
  const { id } = useParams();
  const { orders } = useStore();
  const o = orders.find((x) => x.id === id);
  if (!o) return <div className="wrap section"><h1>Order not found</h1></div>;
  return (
    <div className="wrap">
      <div className="crumbs">
        <Link to="/orders">Orders</Link> / <span className="mono">{o.id}</span>
      </div>
      <div className="two">
        <div className="stack" style={{ gap: 20 }}>
          <div className="card result-hero">
            <span className={`pill ${o.status === 'placed' ? 'pay' : 'refund'}`} style={{ justifySelf: 'start' }}>
              {o.status === 'placed' ? 'Confirmed' : 'Stopped by safety checks'}
            </span>
            <h1 style={{ fontSize: 28 }}>{o.status === 'placed' ? `Order ${o.id} is confirmed` : `We stopped order ${o.id}`}</h1>
            <p className="muted">
              {o.status === 'placed'
                ? `${money(o.subtotal)} for ${o.address.clinic}. Your invoice and shipping documents will follow by email.`
                : `${o.reasons?.[0] ?? 'A safety check failed.'} The order was not placed and you have not been charged. You can choose another batch or delivery address and try again.`}
            </p>
            <span className="tiny muted">{when(o.createdAt)}</span>
          </div>
          {o.checks.length > 0 && (
            <OrderChecks rows={o.checks.map((c) => ({ ...c, state: 'done' as const }))} decision={o.status} orderValue={o.subtotal} reasons={o.reasons} />
          )}
        </div>
        <aside className="card pad">
          <h3>Items</h3>
          <div style={{ marginTop: 10 }}>
            {o.lines.map((l) => (
              <div key={`${l.productId}-${l.lot}`} className="sum-row">
                <span style={{ maxWidth: 220 }}>
                  {l.qty} × {lineProduct(l)?.name}
                  {l.lot && <div className="tiny muted mono">lot {l.lot}</div>}
                </span>
                <span>{money(lineTotal(l))}</span>
              </div>
            ))}
            {o.protection > 0 && (
              <div className="sum-row small">
                <span>Order protection</span>
                <span>{money(o.protection)}</span>
              </div>
            )}
            <div className="sum-row sum-total">
              <span>Total</span>
              <span>{money(o.subtotal + (o.protection ?? 0))}</span>
            </div>
          </div>
          <h3 style={{ marginTop: 20 }}>Ship to</h3>
          <p className="small" style={{ marginTop: 6 }}>
            {o.address.clinic}
            <br />
            {o.address.line1}, {o.address.city}, {COUNTRY[o.address.country]}
          </p>
        </aside>
      </div>
    </div>
  );
}

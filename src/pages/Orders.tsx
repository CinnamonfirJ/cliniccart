import { Link, useParams } from 'react-router-dom';
import { AgentPanel } from '../components/AgentPanel';
import { COUNTRY } from '../lib/agent';
import { lineProduct, lineTotal, money, useStore } from '../lib/store';

const when = (t: number) => new Date(t).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });

export function Orders() {
  const { orders } = useStore();
  return (
    <div className="wrap section">
      <h1>Orders</h1>
      <p className="muted" style={{ marginTop: 6 }}>Placed and blocked orders from this browser.</p>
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
                  <td className="small">{o.checks.length ? `${o.checks.filter((c) => c.state === 'paid').length}/${o.checks.length} passed` : 'none needed'}</td>
                  <td>{money(o.subtotal)}</td>
                  <td>
                    <span className={`pill ${o.status === 'placed' ? 'pay' : 'refund'}`}>{o.status === 'placed' ? 'Placed' : 'Blocked'}</span>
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
              {o.status === 'placed' ? 'Order placed' : 'Order blocked'}
            </span>
            <h1 style={{ fontSize: 28 }}>{o.status === 'placed' ? `Order ${o.id} is confirmed` : `Order ${o.id} was not placed`}</h1>
            <p className="muted">
              {o.status === 'placed'
                ? `${money(o.subtotal)} ordered for ${o.address.clinic}. You will receive the invoice and shipping documents by email (demo: nothing is sent).`
                : `The procurement agent stopped this order: ${o.reason ?? 'a check failed'}. ${money(o.subtotal)} was not spent, and the failed checks were refunded.`}
            </p>
            <span className="tiny muted">{when(o.createdAt)} · {o.network}</span>
          </div>
          {o.checks.length > 0 && <AgentPanel results={o.checks} decision={o.status} orderValue={o.subtotal} network={o.network} reason={o.reason} />}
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
            <div className="sum-row sum-total">
              <span>Subtotal</span>
              <span>{money(o.subtotal)}</span>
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

import { Link } from 'react-router-dom';
import { COUNTRY } from '../lib/agent';
import { money, useStore, type Address } from '../lib/store';

export function Account() {
  const { address, setAddress, orders } = useStore();
  const set = (k: keyof Address) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setAddress({ ...address, [k]: e.target.value } as Address);
  const placed = orders.filter((o) => o.status === 'placed');
  return (
    <div className="wrap section">
      <h1>Account</h1>
      <p className="muted" style={{ marginTop: 6 }}>Demo account: there is no sign-in, and these details stay in this browser.</p>
      <div className="two" style={{ paddingTop: 20 }}>
        <div className="card pad stack" style={{ gap: 14 }}>
          <h3>Clinic details</h3>
          <div className="fields">
            <label className="field">
              Clinic or pharmacy
              <input value={address.clinic} onChange={set('clinic')} />
            </label>
            <label className="field">
              Contact
              <input value={address.contact} onChange={set('contact')} />
            </label>
            <label className="field" style={{ gridColumn: '1 / -1' }}>
              Default delivery address
              <input value={address.line1} onChange={set('line1')} />
            </label>
            <label className="field">
              City
              <input value={address.city} onChange={set('city')} />
            </label>
            <label className="field">
              Country
              <select value={address.country} onChange={set('country')}>
                {Object.entries(COUNTRY).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <p className="tiny muted">Saved automatically.</p>
        </div>
        <aside className="card pad stack">
          <h3>Purchasing</h3>
          <div className="sum-row">
            <span>Orders placed</span>
            <b>{placed.length}</b>
          </div>
          <div className="sum-row">
            <span>Orders blocked by the agent</span>
            <b>{orders.length - placed.length}</b>
          </div>
          <div className="sum-row">
            <span>Spend</span>
            <b>{money(placed.reduce((s, o) => s + o.subtotal, 0))}</b>
          </div>
          <div className="sum-row">
            <span>Payment terms</span>
            <span>Net 30 (demo)</span>
          </div>
          <Link to="/orders" className="btn btn-ghost btn-block">
            View orders
          </Link>
        </aside>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AgentPanel } from '../components/AgentPanel';
import { COUNTRY, plan, run, type CheckResult } from '../lib/agent';
import { gatewayOf, getConfig, loadSettings, networkLabel, protectionFee } from '../lib/pennyhound';
import { BRANCHES, lineProduct, lineTotal, money, useStore, type Address, type Order } from '../lib/store';

export function Checkout() {
  const store = useStore();
  const { address, setAddress, addOrder, clear } = store;
  // Once the agent starts, the page shows the order as it was, even after a placed order empties the cart.
  const [snapshot, setSnapshot] = useState<{ cart: typeof store.cart; subtotal: number }>();
  const cart = snapshot?.cart ?? store.cart;
  const subtotal = snapshot?.subtotal ?? store.subtotal;
  const nav = useNavigate();
  const [step, setStep] = useState<1 | 2>(1);
  const [delivery, setDelivery] = useState<'sea' | 'air'>('sea');
  const [payment, setPayment] = useState<'invoice' | 'transfer'>('invoice');
  const [results, setResults] = useState<CheckResult[]>([]);
  const [decision, setDecision] = useState<'running' | 'placed' | 'blocked' | null>(null);
  const [reason, setReason] = useState<string>();
  const [error, setError] = useState<string>();
  const [orderId, setOrderId] = useState<string>();
  const settings = loadSettings();
  const apiKey = settings.keys[settings.network];
  const imported = cart.some((l) => lineProduct(l)?.imported);

  useEffect(() => {
    if (!cart.length && !orderId) nav('/cart');
  }, [cart.length, orderId, nav]);

  const set = (k: keyof Address) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setAddress({ ...address, [k]: e.target.value } as Address);

  async function placeOrder() {
    setError(undefined);
    setReason(undefined);
    setSnapshot({ cart: store.cart, subtotal: store.subtotal });
    const id = `CC-${Date.now().toString(36).toUpperCase().slice(-6)}`;
    const save = (status: Order['status'], checks: CheckResult[], why?: string) => {
      addOrder({ id, createdAt: Date.now(), lines: cart, address, subtotal, status, checks, network: networkLabel(settings), reason: why });
      setOrderId(id);
      if (status === 'placed') clear();
    };
    if (!imported) return save('placed', []), setDecision('placed');
    if (!apiKey) return setError('The procurement agent has no PennyHound API key for this network yet. Set it up first.');
    setDecision('running');
    try {
      const gw = gatewayOf(settings);
      const cfg = await getConfig(gw);
      const p = plan(cart, address, cfg);
      setResults(p.checks.map((c) => ({ key: c.key, title: c.title, seller: c.seller, state: 'waiting', summary: 'Waiting' })));
      const out = await run(p, gw, apiKey, setResults);
      setReason(out.reason);
      setDecision(out.placed ? 'placed' : 'blocked');
      save(out.placed ? 'placed' : 'blocked', out.results, out.reason);
    } catch (e: any) {
      setDecision(null);
      setError(String(e?.message ?? e));
    }
  }

  const busy = decision === 'running';
  return (
    <div className="wrap">
      <div className="steps" aria-label="Checkout steps">
        <span className={step === 1 ? 'on' : ''}>1 · Delivery</span>›<span className={step === 2 ? 'on' : ''}>2 · Review and place order</span>
      </div>
      <h1>Checkout</h1>
      <div className="two">
        <div className="stack" style={{ gap: 20 }}>
          {step === 1 ? (
            <form
              className="card pad stack"
              style={{ gap: 16 }}
              onSubmit={(e) => {
                e.preventDefault();
                setStep(2);
              }}
            >
              <h3>Deliver to</h3>
              <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 10 }} role="radiogroup" aria-label="Saved addresses">
                {BRANCHES.map((b) => {
                  const on = b.address.line1 === address.line1;
                  return (
                    <button key={b.label} type="button" role="radio" aria-checked={on} className={`opt ${on ? 'on' : ''}`} onClick={() => setAddress(b.address)}>
                      <span>
                        <b className="small">{b.label}</b>
                        <div className="tiny muted">
                          {b.address.city}, {COUNTRY[b.address.country]}
                        </div>
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="fields">
                <label className="field">
                  Clinic or pharmacy
                  <input required value={address.clinic} onChange={set('clinic')} />
                </label>
                <label className="field">
                  Contact
                  <input required value={address.contact} onChange={set('contact')} />
                </label>
                <label className="field" style={{ gridColumn: '1 / -1' }}>
                  Street address
                  <input required value={address.line1} onChange={set('line1')} />
                </label>
                <label className="field">
                  City
                  <input required value={address.city} onChange={set('city')} />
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
                <label className="field">
                  Phone
                  <input value={address.phone} onChange={set('phone')} />
                </label>
              </div>
              <h3 style={{ marginTop: 8 }}>Shipping</h3>
              <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                {(
                  [
                    ['sea', 'Sea freight, consolidated', '18–25 days · included'],
                    ['air', 'Air freight', '5–7 days · quoted on invoice'],
                  ] as const
                ).map(([k, t, d]) => (
                  <label key={k} className={`radio-card ${delivery === k ? 'on' : ''}`}>
                    <input type="radio" name="delivery" checked={delivery === k} onChange={() => setDelivery(k)} />
                    <span>
                      <b className="small">{t}</b>
                      <div className="tiny muted">{d}</div>
                    </span>
                  </label>
                ))}
              </div>
              <button className="btn btn-primary" style={{ justifySelf: 'start' }}>
                Continue to review
              </button>
            </form>
          ) : (
            <>
              <div className="card pad stack" style={{ gap: 12 }}>
                <div className="row between">
                  <h3>Delivery</h3>
                  <button className="btn btn-ghost btn-sm" onClick={() => setStep(1)} disabled={busy}>
                    Change
                  </button>
                </div>
                <p className="small">
                  {address.clinic}, {address.contact}
                  <br />
                  {address.line1}, {address.city}, {COUNTRY[address.country]}
                  <br />
                  <span className="muted">{delivery === 'sea' ? 'Sea freight, consolidated' : 'Air freight'}</span>
                </p>
                <h3 style={{ marginTop: 6 }}>Payment</h3>
                <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  {(
                    [
                      ['invoice', 'Invoice, net 30', 'For registered clinics'],
                      ['transfer', 'Bank transfer', 'Pro-forma invoice by email'],
                    ] as const
                  ).map(([k, t, d]) => (
                    <label key={k} className={`radio-card ${payment === k ? 'on' : ''}`}>
                      <input type="radio" name="payment" checked={payment === k} onChange={() => setPayment(k)} disabled={busy} />
                      <span>
                        <b className="small">{t}</b>
                        <div className="tiny muted">{d}</div>
                      </span>
                    </label>
                  ))}
                </div>
                <p className="tiny muted">Demo: no payment is taken and no order is shipped.</p>
              </div>

              {imported && !apiKey && (
                <div className="alert warn">
                  This order has direct-import lines, so the procurement agent must check them first. It has no PennyHound key for {networkLabel(settings)} yet.{' '}
                  <Link to="/agent" className="link">
                    Set up the agent
                  </Link>
                </div>
              )}
              {error && <div className="alert err">{error}</div>}
              {(results.length > 0 || busy) && <AgentPanel results={results} decision={decision} orderValue={subtotal} network={networkLabel(settings)} reason={reason} />}
              {orderId && (
                <div className="row">
                  <Link to={`/order/${orderId}`} className="btn btn-primary">
                    View order {orderId}
                  </Link>
                  {decision === 'blocked' && (
                    <Link to="/cart" className="btn btn-ghost">
                      Back to cart
                    </Link>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        <aside className="card pad">
          <h3>Your order</h3>
          <div style={{ marginTop: 10 }}>
            {cart.map((l) => (
              <div key={`${l.productId}-${l.lot}`} className="sum-row">
                <span style={{ maxWidth: 220 }}>
                  {l.qty} × {lineProduct(l).name}
                  {l.lot && <div className="tiny muted mono">lot {l.lot}</div>}
                </span>
                <span>{money(lineTotal(l))}</span>
              </div>
            ))}
            <div className="sum-row sum-total">
              <span>Subtotal</span>
              <span>{money(subtotal)}</span>
            </div>
            {imported && (
              <div className="sum-row muted small">
                <span>Protected Checkout (15 bps)</span>
                <span>{money(protectionFee(subtotal))}</span>
              </div>
            )}
          </div>
          {step === 2 && (
            <button className="btn btn-primary btn-block" style={{ marginTop: 16 }} onClick={placeOrder} disabled={busy || !!orderId || (imported && !apiKey)}>
              {busy ? 'Agent is checking…' : imported ? 'Verify and place order' : 'Place order'}
            </button>
          )}
          {imported && <p className="tiny muted" style={{ marginTop: 10 }}>Before ordering, the agent pays one cent per check through PennyHound. A failed check is refunded on-chain.</p>}
        </aside>
      </div>
    </div>
  );
}

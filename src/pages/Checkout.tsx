import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { OrderChecks, type Running } from '../components/OrderChecks';
import { COUNTRY, decide, planChecks, protectionFee, type CheckResult, type CheckSpec } from '../lib/checks';
import { BRANCHES, lineProduct, lineTotal, money, useStore, type Address, type Order } from '../lib/store';

export function Checkout() {
  const store = useStore();
  const { address, setAddress, addOrder, clear } = store;
  // Once the checks start, the page shows the order as it was, even after a placed order empties the cart.
  const [snapshot, setSnapshot] = useState<{ cart: typeof store.cart; subtotal: number }>();
  const cart = snapshot?.cart ?? store.cart;
  const subtotal = snapshot?.subtotal ?? store.subtotal;
  const nav = useNavigate();
  const [step, setStep] = useState<1 | 2>(1);
  const [delivery, setDelivery] = useState<'sea' | 'air'>('sea');
  const [payment, setPayment] = useState<'invoice' | 'transfer'>('invoice');
  const [rows, setRows] = useState<Running[]>([]);
  const [decision, setDecision] = useState<'running' | 'placed' | 'blocked' | null>(null);
  const [reasons, setReasons] = useState<string[]>();
  const [error, setError] = useState<string>();
  const [orderId, setOrderId] = useState<string>();
  const imported = cart.some((l) => lineProduct(l)?.imported);

  useEffect(() => {
    if (!cart.length && !orderId) nav('/cart');
  }, [cart.length, orderId, nav]);

  const set = (k: keyof Address) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setAddress({ ...address, [k]: e.target.value } as Address);

  async function checkOne(spec: CheckSpec): Promise<CheckResult> {
    const r = await fetch('/api/check', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ spec }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error ?? `Checks unavailable (${r.status})`);
    return j as CheckResult;
  }

  async function placeOrder() {
    setError(undefined);
    setReasons(undefined);
    setSnapshot({ cart: store.cart, subtotal: store.subtotal });
    const lines = store.cart;
    const value = store.subtotal;
    const id = `CC-${Date.now().toString(36).toUpperCase().slice(-6)}`;
    const save = (status: Order['status'], checks: CheckResult[], why?: string[]) => {
      addOrder({ id, createdAt: Date.now(), lines, address, subtotal: value, status, checks, protection: checks.length ? protectionFee(value) : 0, reasons: why });
      setOrderId(id);
      if (status === 'placed') clear();
    };
    const specs = planChecks(lines, address.country);
    if (!specs.length) {
      setDecision('placed');
      return save('placed', []);
    }
    setDecision('running');
    const done: CheckResult[] = [];
    const show = (running?: number) =>
      setRows(specs.map((sp, i) => (done[i] ? { ...done[i], state: 'done' as const } : { key: sp.key, title: sp.title, state: i === running ? ('running' as const) : ('waiting' as const) })));
    try {
      for (const [i, spec] of specs.entries()) {
        show(i);
        done[i] = await checkOne(spec);
      }
      show();
      const d = decide(done);
      setReasons(d.reasons);
      setDecision(d.placed ? 'placed' : 'blocked');
      save(d.placed ? 'placed' : 'blocked', done, d.reasons);
    } catch (e: any) {
      setDecision(null);
      setRows([]);
      setError(`We couldn't run the order checks right now, so nothing was ordered. ${String(e?.message ?? e)}`);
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
              </div>

              {error && <div className="alert err">{error}</div>}
              {rows.length > 0 && <OrderChecks rows={rows} decision={decision === 'running' || !decision ? 'checking' : decision} orderValue={subtotal} reasons={reasons} />}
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
            <div className="sum-row" style={{ borderTop: '1px solid var(--line)', marginTop: 8, paddingTop: 10 }}>
              <span>Subtotal</span>
              <span>{money(subtotal)}</span>
            </div>
            {imported && (
              <div className="sum-row small">
                <span>Order protection (0.15%)</span>
                <span>{money(protectionFee(subtotal))}</span>
              </div>
            )}
            <div className="sum-row small muted">
              <span>Shipping</span>
              <span>{delivery === 'sea' ? 'Included' : 'On invoice'}</span>
            </div>
            <div className="sum-row sum-total">
              <span>Total</span>
              <span>{money(subtotal + (imported ? protectionFee(subtotal) : 0))}</span>
            </div>
          </div>
          {step === 2 && (
            <button className="btn btn-primary btn-block" style={{ marginTop: 16 }} onClick={placeOrder} disabled={busy || !!orderId}>
              {busy ? 'Checking your order…' : 'Place order'}
            </button>
          )}
          {imported && <p className="tiny muted" style={{ marginTop: 10 }}>Factory-direct items are checked before we confirm your order. If a check fails, we stop the order and you aren't charged.</p>}
        </aside>
      </div>
    </div>
  );
}

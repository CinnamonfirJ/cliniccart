import { useState, type ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { CATEGORIES } from '../data/products';
import { useStore } from '../lib/store';

export function Layout({ children }: { children: ReactNode }) {
  const { count } = useStore();
  const nav = useNavigate();
  const [q, setQ] = useState('');
  return (
    <>
      <div className="demo-banner">
        <div className="wrap row between">
          <span>
            <b>Demo storefront.</b> Not a real shop: no real orders, payments or sign-in. Built to demonstrate PennyHound.
          </span>
          <Link to="/about">How it works</Link>
        </div>
      </div>
      <header className="header">
        <div className="wrap header-in">
          <Link to="/" className="logo" aria-label="ClinicCart home">
            <span className="logo-mark">
              <svg width="18" height="18" viewBox="0 0 32 32" aria-hidden>
                <path d="M12 4h8v8h8v8h-8v8h-8v-8H4v-8h8z" fill="#fff" />
              </svg>
            </span>
            ClinicCart
          </Link>
          <form
            className="search"
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              nav(`/shop?q=${encodeURIComponent(q)}`);
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6b7c88" strokeWidth="2" aria-hidden>
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input placeholder="Search gloves, masks, syringes…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search products" />
          </form>
          <nav className="nav-actions">
            <NavLink to="/orders" className="nav-link">
              Orders
            </NavLink>
            <NavLink to="/account" className="nav-link">
              Account
            </NavLink>
            <NavLink to="/agent" className="nav-link">
              Procurement agent
            </NavLink>
            <Link to="/cart" className="cart-btn">
              Cart <span className="cart-count">{count}</span>
            </Link>
          </nav>
        </div>
        <div className="subnav">
          <div className="wrap subnav-in">
            <NavLink to="/shop" end>
              All products
            </NavLink>
            {CATEGORIES.map((c) => (
              <NavLink key={c.id} to={`/shop/${c.id}`}>
                {c.name}
              </NavLink>
            ))}
          </div>
        </div>
      </header>
      <main>{children}</main>
      <footer className="footer">
        <div className="wrap footer-grid">
          <div className="stack">
            <span className="logo">ClinicCart</span>
            <p className="small">
              A demo medical-supplies storefront. Brands, lots and companies are fictional. Imported orders are checked by a procurement agent that buys its facts through{' '}
              <a className="link" href="https://pennyhound-mainnet.onrender.com" target="_blank" rel="noreferrer" style={{ display: 'inline' }}>
                PennyHound
              </a>
              .
            </p>
          </div>
          <div>
            <h4>Shop</h4>
            {CATEGORIES.slice(0, 4).map((c) => (
              <Link key={c.id} to={`/shop/${c.id}`}>
                {c.name}
              </Link>
            ))}
          </div>
          <div>
            <h4>Your clinic</h4>
            <Link to="/orders">Orders</Link>
            <Link to="/account">Account</Link>
            <Link to="/agent">Procurement agent</Link>
          </div>
          <div>
            <h4>About</h4>
            <Link to="/about">How ordering works</Link>
            <Link to="/about#demo">About this demo</Link>
          </div>
        </div>
      </footer>
    </>
  );
}

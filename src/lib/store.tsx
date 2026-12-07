import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { productById, type Product } from '../data/products';
import type { CheckResult } from './checks';

export interface CartLine {
  productId: string;
  /** Imported lines name the manufacturer lot they ship from. */
  lot?: string;
  size?: string;
  qty: number;
}

export interface Address {
  clinic: string;
  contact: string;
  phone: string;
  line1: string;
  city: string;
  country: 'NG' | 'GH' | 'KE';
}

export interface Order {
  id: string;
  createdAt: number;
  lines: CartLine[];
  address: Address;
  subtotal: number;
  status: 'placed' | 'blocked';
  checks: CheckResult[];
  protection: number;
  reasons?: string[];
}

function useStored<T>(key: string, initial: T) {
  const [v, setV] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(v));
  }, [key, v]);
  return [v, setV] as const;
}

export const DEFAULT_ADDRESS: Address = {
  clinic: 'Harmony Community Pharmacy',
  contact: 'Purchasing desk',
  phone: '+234 800 000 0000',
  line1: '14 Adeola Odeku Street, Victoria Island',
  city: 'Lagos',
  country: 'NG',
};

/** Saved delivery addresses for the clinic's branches. */
export const BRANCHES: { label: string; address: Address }[] = [
  { label: 'Lagos head office', address: DEFAULT_ADDRESS },
  { label: 'Accra branch', address: { clinic: 'Harmony Community Pharmacy, Osu', contact: 'Branch manager', phone: '+233 30 000 0000', line1: '5 Oxford Street, Osu', city: 'Accra', country: 'GH' } },
  { label: 'Nairobi branch', address: { clinic: 'Harmony Community Pharmacy, Westlands', contact: 'Branch manager', phone: '+254 20 000 0000', line1: '12 Waiyaki Way, Westlands', city: 'Nairobi', country: 'KE' } },
];

interface Store {
  cart: CartLine[];
  add(line: CartLine): void;
  setQty(i: number, qty: number): void;
  remove(i: number): void;
  clear(): void;
  count: number;
  subtotal: number;
  orders: Order[];
  addOrder(o: Order): void;
  address: Address;
  setAddress(a: Address): void;
}

const Ctx = createContext<Store | null>(null);

export const lineProduct = (l: CartLine) => productById(l.productId) as Product;
export const lineTotal = (l: CartLine) => (productById(l.productId)?.price ?? 0) * l.qty;

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useStored<CartLine[]>('cc.cart', []);
  const [orders, setOrders] = useStored<Order[]>('cc.orders', []);
  const [address, setAddress] = useStored<Address>('cc.address', DEFAULT_ADDRESS);
  const value = useMemo<Store>(
    () => ({
      cart,
      add(line) {
        setCart((c) => {
          const i = c.findIndex((x) => x.productId === line.productId && x.lot === line.lot);
          if (i < 0) return [...c, line];
          const next = [...c];
          next[i] = { ...next[i], qty: next[i].qty + line.qty };
          return next;
        });
      },
      setQty: (i, qty) => setCart((c) => c.map((l, k) => (k === i ? { ...l, qty: Math.max(1, Math.min(5000, qty)) } : l))),
      remove: (i) => setCart((c) => c.filter((_, k) => k !== i)),
      clear: () => setCart([]),
      count: cart.reduce((s, l) => s + l.qty, 0),
      subtotal: cart.reduce((s, l) => s + lineTotal(l), 0),
      orders,
      addOrder: (o) => setOrders((os) => [o, ...os].slice(0, 50)),
      address,
      setAddress,
    }),
    [cart, orders, address, setCart, setOrders, setAddress],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('StoreProvider missing');
  return s;
}

export const money = (n: number, currency = 'USD') =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: currency === 'USD' ? 2 : 0 }).format(n);

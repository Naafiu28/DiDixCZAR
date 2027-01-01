"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { SEED } from "./seed.ts";
import { OrderProblem, checkStore, cleanCart, lineKey, makeOrder, takeStock, type Field } from "./shop.ts";
import type { CartLine, Order, OrderInput, Store } from "./types.ts";

/** In the demo there is no server: the store, the bag and the orders live in this browser. */
export const DEMO = process.env.NEXT_PUBLIC_DEMO === "1";

interface Shop {
  store: Store;
  cart: CartLine[];
  orders: Order[];
  /** False until the saved bag and the current store have been read, so nothing flickers from empty to full by surprise. */
  ready: boolean;
  bagOpen: boolean;
  setBagOpen(open: boolean): void;
  /** Returns false when there is no more of it in stock. */
  add(line: CartLine): boolean;
  setQuantity(line: CartLine, quantity: number): void;
  place(input: Omit<OrderInput, "lines">): Promise<Order>;
  save(next: Store, password: string): Promise<void>;
  reset(): void;
}

const Context = createContext<Shop | null>(null);
export function useShop(): Shop {
  const shop = useContext(Context);
  if (!shop) throw new Error("useShop needs a ShopProvider above it");
  return shop;
}

const KEYS = { store: "didixczar.store.3", cart: "didixczar.bag.3", orders: "didixczar.orders.3" };
function read(key: string): unknown {
  try { return JSON.parse(localStorage.getItem(key) ?? "null"); } catch { return null; }
}
function write(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* A private window may refuse. The page still works until it is closed. */ }
}
const api = (path: string) => `${process.env.NEXT_PUBLIC_BASE ?? ""}/api/${path}`;

async function currentStore(): Promise<Store> {
  if (!DEMO) {
    const response = await fetch(api("store"));
    if (response.ok) return response.json();
  }
  return checkStore(read(KEYS.store)).store ?? SEED;
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const [store, setStore] = useState<Store>(SEED);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [ready, setReady] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);

  useEffect(() => {
    let gone = false;
    currentStore().catch(() => SEED).then((now) => {
      if (gone) return;
      const past = read(KEYS.orders);
      setStore(now);
      setCart(cleanCart(read(KEYS.cart), now.products));
      setOrders(Array.isArray(past) ? past : []);
      setReady(true);
    });
    return () => { gone = true; };
  }, []);
  useEffect(() => { if (ready) write(KEYS.cart, cart); }, [cart, ready]);

  const add = useCallback((line: CartLine) => {
    const count = (lines: CartLine[]) => lines.reduce((n, l) => n + l.quantity, 0);
    const next = cleanCart([...cart, line], store.products);
    const grew = count(next) > count(cart);
    if (grew) setCart(next);
    return grew;
  }, [cart, store]);

  const setQuantity = useCallback((line: CartLine, quantity: number) => {
    setCart((now) => cleanCart(now.map((l) => (lineKey(l) === lineKey(line) ? { ...l, quantity } : l)), store.products));
  }, [store]);

  const place = useCallback(async (input: Omit<OrderInput, "lines">) => {
    const full = { ...input, lines: cart };
    let order: Order;
    if (DEMO) {
      order = makeOrder(store, full);
      const left = takeStock(store, order);
      setStore(left);
      write(KEYS.store, left);
    } else {
      const response = await fetch(api("orders"), { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(full) });
      const answer = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (response.status === 409) { const now = await currentStore(); setStore(now); setCart((c) => cleanCart(c, now.products)); }
        throw new OrderProblem((answer.field ?? "lines") as Field, answer.message ?? "The store did not answer. Try again in a moment.");
      }
      order = answer;
      setStore(await currentStore());
    }
    setOrders((past) => { const next = [order, ...past].slice(0, 50); write(KEYS.orders, next); return next; });
    setCart([]);
    return order;
  }, [cart, store]);

  const save = useCallback(async (next: Store, password: string) => {
    const { problem } = checkStore(next);
    if (problem) throw new Error(problem);
    let saved = next;
    if (DEMO) write(KEYS.store, next);
    else {
      const response = await fetch(api("store"), { method: "PUT", headers: { "content-type": "application/json", authorization: `Bearer ${password}` }, body: JSON.stringify({ store: next, base: store }) });
      const answer = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(answer.message ?? "The store did not answer. Nothing was saved.");
      saved = answer;
    }
    setStore(saved);
    setCart((c) => cleanCart(c, saved.products));
  }, [store]);

  const reset = useCallback(() => {
    for (const key of Object.values(KEYS)) try { localStorage.removeItem(key); } catch { /* nothing was kept */ }
    setStore(SEED); setCart([]); setOrders([]);
  }, []);

  const value = useMemo(() => ({ store, cart, orders, ready, bagOpen, setBagOpen, add, setQuantity, place, save, reset }), [store, cart, orders, ready, bagOpen, add, setQuantity, place, save, reset]);
  return <Context value={value}>{children}</Context>;
}

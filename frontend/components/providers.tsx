"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { CartItem, User } from "@/lib/types";

type Session = { token: string; user: User };
type Store = {
  ready: boolean;
  items: CartItem[];
  count: number;
  promo: string;
  session: Session | null;
  add: (variantId: number, quantity: number) => void;
  setQuantity: (variantId: number, quantity: number) => void;
  remove: (variantId: number) => void;
  clear: () => void;
  setPromo: (code: string) => void;
  signIn: (session: Session) => void;
  signOut: () => void;
};

const Context = createContext<Store | null>(null);
const MAX = 20;

function read<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, value: unknown) {
  try { window.localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage unavailable */ }
}

export function Providers({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [items, setItems] = useState<CartItem[]>([]);
  const [promo, setPromo] = useState("");
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    const load = () => {
      setItems(read<CartItem[]>("cart", []));
      setPromo(read("promo", ""));
      setSession(read<Session | null>("session", null));
      setReady(true);
    };
    load();
    window.addEventListener("storage", load); // keep several tabs in step
    return () => window.removeEventListener("storage", load);
  }, []);

  useEffect(() => { if (ready) write("cart", items); }, [ready, items]);
  useEffect(() => { if (ready) write("promo", promo); }, [ready, promo]);
  useEffect(() => { if (ready) write("session", session); }, [ready, session]);

  const add = useCallback((variantId: number, quantity: number) => setItems((list) => {
    const found = list.find((i) => i.variantId === variantId);
    return found
      ? list.map((i) => (i === found ? { ...i, quantity: Math.min(MAX, i.quantity + quantity) } : i))
      : [...list, { variantId, quantity: Math.min(MAX, quantity) }];
  }), []);
  const setQuantity = useCallback((variantId: number, quantity: number) => setItems((list) =>
    list.map((i) => (i.variantId === variantId ? { ...i, quantity: Math.max(1, Math.min(MAX, quantity)) } : i))), []);
  const remove = useCallback((variantId: number) => setItems((list) => list.filter((i) => i.variantId !== variantId)), []);
  const clear = useCallback(() => { setItems([]); setPromo(""); }, []);
  const signOut = useCallback(() => setSession(null), []);

  const value = useMemo<Store>(() => ({
    ready, items, promo, session, add, setQuantity, remove, clear, setPromo, signIn: setSession, signOut,
    count: items.reduce((sum, i) => sum + i.quantity, 0),
  }), [ready, items, promo, session, add, setQuantity, remove, clear, signOut]);

  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useStore() {
  const store = useContext(Context);
  if (!store) throw new Error("useStore must be used inside <Providers>");
  return store;
}

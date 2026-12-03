"use client";

import { useEffect, useState } from "react";
import { useStore } from "./providers";
import { api } from "@/lib/client";
import type { Quote } from "@/lib/types";

/** Asks the server to price the cart whenever it changes. */
export function useQuote() {
  const { ready, items, promo, remove } = useStore();
  const [quote, setQuote] = useState<Quote | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!ready) return;
    let stale = false;
    api<Quote>("/cart/quote", { body: { items, promoCode: promo || null } })
      .then((result) => {
        if (stale) return;
        setQuote(result);
        setError("");
        const known = new Set(result.items.map((line) => line.variantId));
        items.filter((i) => !known.has(i.variantId)).forEach((i) => remove(i.variantId));
      })
      .catch((e: Error) => { if (!stale) setError(e.message); });
    return () => { stale = true; };
  }, [ready, items, promo, remove]);

  return { quote, error };
}

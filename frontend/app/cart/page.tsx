"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { useStore } from "@/components/providers";
import { Breadcrumb, Summary } from "@/components/ui";
import { useQuote } from "@/components/useQuote";
import { money } from "@/lib/format";

export default function Cart() {
  const { ready, items, promo, setPromo, setQuantity, remove } = useStore();
  const { quote, error } = useQuote();
  const [code, setCode] = useState("");
  useEffect(() => setCode(promo), [promo]);

  function apply(event: FormEvent) {
    event.preventDefault();
    setPromo(code.trim());
  }

  const overStock = quote?.items.some((l) => l.quantity > l.stock) ?? false;

  return (
    <div className="wrap">
      <Breadcrumb trail={[{ label: "Cart" }]} />
      <h1 className="display mb-6 text-4xl">Your cart</h1>
      {error && <p role="alert" className="mb-4 text-sale">{error}</p>}
      {ready && items.length === 0 ? (
        <div className="card py-16 text-center">
          <p className="text-black/60">Your cart is empty.</p>
          <Link href="/shop" className="btn mt-5">Continue shopping</Link>
        </div>
      ) : !quote ? <p className="text-black/60">Loading your cart…</p> : (
        <div className="grid items-start gap-5 lg:grid-cols-[1.4fr_1fr]">
          <ul className="card divide-y divide-black/10">
            {quote.items.map((l) => (
              <li key={l.variantId} className="flex gap-4 py-5 first:pt-0 last:pb-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={l.image} alt="" className="size-24 rounded-xl md:size-32" />
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex justify-between gap-2">
                    <Link href={`/product/${l.productSlug}`} className="font-bold md:text-xl">{l.productName}</Link>
                    <button onClick={() => remove(l.variantId)} className="cursor-pointer text-sm text-sale" aria-label={`Remove ${l.productName}`}>Remove</button>
                  </div>
                  <p className="text-sm">Size: <span className="text-black/60">{l.size}</span></p>
                  <p className="text-sm">Color: <span className="text-black/60">{l.colorName}</span></p>
                  {l.quantity > l.stock && <p className="text-sm text-sale">Only {l.stock} left in stock</p>}
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xl font-bold md:text-2xl">{money(l.lineTotal)}</span>
                    <div className="flex items-center gap-4 rounded-full bg-mist px-4 py-2">
                      <button className="cursor-pointer disabled:opacity-30" disabled={l.quantity <= 1} onClick={() => setQuantity(l.variantId, Math.min(l.quantity - 1, l.stock))} aria-label="Decrease quantity">−</button>
                      <span className="text-sm font-medium">{l.quantity}</span>
                      <button className="cursor-pointer disabled:opacity-30" disabled={l.quantity >= Math.min(20, l.stock)} onClick={() => setQuantity(l.variantId, l.quantity + 1)} aria-label="Increase quantity">+</button>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <div className="card space-y-5">
            <h2 className="text-2xl font-bold">Order Summary</h2>
            <Summary totals={quote.totals} />
            <form onSubmit={apply} className="flex gap-3">
              <input value={code} onChange={(e) => setCode(e.target.value)} maxLength={40} className="field" placeholder="Add promo code" aria-label="Promo code" />
              <button className="btn !px-8">Apply</button>
            </form>
            <p role="status" className="text-sm">
              {quote.promoError ? <span className="text-sale">{quote.promoError}</span> : quote.promoCode && `${quote.promoCode} applied.`}
              {promo && <button className="ml-2 cursor-pointer underline" onClick={() => setPromo("")}>Remove code</button>}
            </p>
            {overStock || quote.promoError
              ? <button className="btn w-full" disabled>Go to Checkout →</button>
              : <Link href="/checkout" className="btn w-full">Go to Checkout →</Link>}
          </div>
        </div>
      )}
    </div>
  );
}

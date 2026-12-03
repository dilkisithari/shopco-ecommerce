"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useStore } from "@/components/providers";
import { Breadcrumb, Summary } from "@/components/ui";
import { useQuote } from "@/components/useQuote";
import { api, ApiError } from "@/lib/client";
import { money } from "@/lib/format";
import type { Order } from "@/lib/types";

const fields = [
  { name: "fullName", label: "Full name", autoComplete: "name", maxLength: 100 },
  { name: "phone", label: "Phone number", autoComplete: "tel", maxLength: 20, pattern: "[0-9+ \\(\\)\\-]{7,20}" },
  { name: "address", label: "Street address", autoComplete: "street-address", maxLength: 255 },
  { name: "city", label: "City", autoComplete: "address-level2", maxLength: 100 },
  { name: "postalCode", label: "Postal code", autoComplete: "postal-code", maxLength: 20 },
];

export default function Checkout() {
  const { ready, session, items, promo, clear, signOut } = useStore();
  const { quote, error } = useQuote();
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const placed = useRef(false);

  useEffect(() => {
    if (!ready || placed.current) return;
    if (items.length === 0) router.replace("/cart");
    else if (!session) router.replace("/login?next=/checkout");
  }, [ready, session, items.length, router]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const form = Object.fromEntries(new FormData(event.currentTarget));
    try {
      const order = await api<Order>("/orders", { token: session?.token, body: { ...form, items, promoCode: promo || null } });
      placed.current = true;
      router.push(`/orders/${order.orderNumber}?placed=1`);
      clear();
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) signOut();
      setMessage((e as Error).message);
      setBusy(false);
    }
  }

  if (!ready || !session || !quote) return <p className="wrap py-16 text-black/60">{error || "Loading checkout…"}</p>;

  return (
    <div className="wrap">
      <Breadcrumb trail={[{ label: "Cart", href: "/cart" }, { label: "Checkout" }]} />
      <h1 className="display mb-6 text-4xl">Checkout</h1>
      <form onSubmit={submit} className="grid items-start gap-5 lg:grid-cols-[1.4fr_1fr]">
        <div className="card space-y-4">
          <h2 className="text-xl font-bold">Delivery details</h2>
          {fields.map((f) => (
            <label key={f.name} className="block text-sm font-medium">{f.label}
              <input required name={f.name} autoComplete={f.autoComplete} maxLength={f.maxLength} pattern={f.pattern}
                defaultValue={f.name === "fullName" ? session.user.name : ""} className="field mt-1 font-normal" />
            </label>
          ))}
          <fieldset className="space-y-2 pt-2">
            <legend className="mb-2 text-xl font-bold">Payment</legend>
            <label className="flex gap-3"><input type="radio" name="paymentMethod" value="COD" defaultChecked /> Cash on delivery</label>
            <label className="flex gap-3"><input type="radio" name="paymentMethod" value="BANK_TRANSFER" /> Bank transfer</label>
          </fieldset>
        </div>
        <div className="card space-y-5">
          <h2 className="text-2xl font-bold">Order Summary</h2>
          <ul className="space-y-2 text-sm">
            {quote.items.map((l) => <li key={l.variantId} className="flex justify-between gap-3"><span>{l.quantity} × {l.productName} ({l.colorName}, {l.size})</span><span>{money(l.lineTotal)}</span></li>)}
          </ul>
          <Summary totals={quote.totals} />
          {message && <p role="alert" className="text-sm text-sale">{message}</p>}
          <button className="btn w-full" disabled={busy}>{busy ? "Placing order…" : "Place Order"}</button>
          <Link href="/cart" className="block text-center text-sm underline">Back to cart</Link>
        </div>
      </form>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
import { useStore } from "./providers";
import { Price, Stars } from "./ui";
import type { ProductDetail } from "@/lib/types";

export function ProductView({ product }: { product: ProductDetail }) {
  const colors = [...new Map(product.variants.map((v) => [v.colorName, v])).values()];
  const [color, setColor] = useState(colors[0]?.colorName ?? "");
  const [size, setSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const { add, items } = useStore();

  const sizes = product.variants.filter((v) => v.colorName === color);
  const selected = sizes.find((v) => v.size === size && v.stock > 0) ?? sizes.find((v) => v.stock > 0);
  const inCart = items.find((i) => i.variantId === selected?.id)?.quantity ?? 0;
  const available = selected ? Math.max(0, Math.min(20, selected.stock) - inCart) : 0;
  const amount = Math.min(quantity, Math.max(1, available));
  const image = sizes[0]?.image ?? product.image;

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div className="flex flex-col-reverse gap-3 md:flex-row">
        <div className="flex gap-3 md:flex-col">
          {colors.map((c) => (
            <button key={c.colorName} onClick={() => { setColor(c.colorName); setAdded(false); }} aria-label={`Show ${c.colorName}`}
              className={`w-24 cursor-pointer overflow-hidden rounded-[18px] border md:w-32 ${c.colorName === color ? "border-black" : "border-transparent"}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.image} alt="" />
            </button>
          ))}
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image} alt={`${product.name} in ${color}`} className="aspect-square w-full min-w-0 flex-1 self-start rounded-[20px]" />
      </div>
      <div>
        <h1 className="display text-3xl md:text-4xl">{product.name}</h1>
        <div className="mt-3"><Stars rating={product.rating} /></div>
        <div className="mt-3"><Price price={product.price} originalPrice={product.originalPrice} large /></div>
        <p className="mt-4 border-b border-black/10 pb-6 text-black/60">{product.description}</p>

        <div className="border-b border-black/10 py-5">
          <p className="mb-3 text-black/60">Select Colors</p>
          <div className="flex gap-3">
            {colors.map((c) => (
              <button key={c.colorName} onClick={() => { setColor(c.colorName); setAdded(false); }} aria-label={c.colorName} aria-pressed={c.colorName === color}
                className="grid size-9 cursor-pointer place-items-center rounded-full border border-black/20" style={{ background: c.colorHex }}>
                {c.colorName === color && <span className="font-bold text-white mix-blend-difference">✓</span>}
              </button>
            ))}
          </div>
        </div>
        <div className="border-b border-black/10 py-5">
          <p className="mb-3 text-black/60">Choose Size</p>
          <div className="flex flex-wrap gap-3">
            {sizes.map((v) => (
              <button key={v.id} disabled={v.stock === 0} onClick={() => { setSize(v.size); setAdded(false); }} aria-pressed={selected?.id === v.id}
                className={`cursor-pointer rounded-full px-6 py-3 text-sm disabled:cursor-not-allowed disabled:line-through disabled:opacity-40 ${selected?.id === v.id ? "bg-black text-white" : "bg-mist text-black/60"}`}>
                {v.size}
              </button>
            ))}
          </div>
        </div>
        <div className="flex gap-4 pt-6">
          <div className="flex items-center gap-6 rounded-full bg-mist px-5 text-xl">
            <button className="cursor-pointer disabled:opacity-30" disabled={amount <= 1} onClick={() => setQuantity(amount - 1)} aria-label="Decrease quantity">−</button>
            <span className="text-base font-medium">{amount}</span>
            <button className="cursor-pointer disabled:opacity-30" disabled={amount >= available} onClick={() => setQuantity(amount + 1)} aria-label="Increase quantity">+</button>
          </div>
          <button className="btn flex-1 !px-4" disabled={!selected || available === 0}
            onClick={() => { if (selected) { add(selected.id, amount); setQuantity(1); setAdded(true); } }}>
            {!selected ? "Out of Stock" : available === 0 ? "Maximum in cart" : "Add to Cart"}
          </button>
        </div>
        <p role="status" className="mt-3 text-sm">{added && <>Added to your cart. <Link href="/cart" className="font-bold underline">View cart</Link></>}</p>
      </div>
    </div>
  );
}

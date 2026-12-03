"use client";

import Link from "next/link";
import { useState } from "react";
import type { Filters } from "@/lib/types";

type Values = Record<string, string>;

/** A plain GET form: every filter lives in the URL, so results can be shared and bookmarked. */
export function FilterPanel({ filters, values }: { filters: Filters; values: Values }) {
  const [open, setOpen] = useState(false);

  const group = (title: string, name: string, options: { value: string; label: string }[]) => (
    <fieldset className="border-t border-black/10 pt-4">
      <legend className="sr-only">{title}</legend>
      <p className="mb-3 text-lg font-bold" aria-hidden>{title}</p>
      <div className="flex flex-wrap gap-2">
        {[{ value: "", label: "All" }, ...options].map((o) => (
          <label key={o.value}>
            <input type="radio" name={name} value={o.value} defaultChecked={(values[name] ?? "") === o.value} className="peer sr-only" />
            <span className="chip block">{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );

  return (
    <aside>
      <button type="button" className="btn-outline w-full lg:hidden" onClick={() => setOpen(!open)} aria-expanded={open}>{open ? "Hide filters" : "Show filters"}</button>
      <form action="/shop" className={`card mt-4 space-y-5 lg:mt-0 lg:block ${open ? "block" : "hidden"}`}>
        <h2 className="text-xl font-bold">Filters</h2>
        {values.q && <input type="hidden" name="q" value={values.q} />}
        {values.sort && <input type="hidden" name="sort" value={values.sort} />}
        {values.onSale && <input type="hidden" name="onSale" value={values.onSale} />}
        {group("Category", "category", filters.categories)}
        <fieldset className="border-t border-black/10 pt-4">
          <legend className="sr-only">Price</legend>
          <p className="mb-3 text-lg font-bold" aria-hidden>Price</p>
          <div className="flex gap-3">
            <input type="number" name="minPrice" min={0} defaultValue={values.minPrice} placeholder="Min $" aria-label="Minimum price" className="field" />
            <input type="number" name="maxPrice" min={0} defaultValue={values.maxPrice} placeholder="Max $" aria-label="Maximum price" className="field" />
          </div>
        </fieldset>
        <fieldset className="border-t border-black/10 pt-4">
          <legend className="sr-only">Colour</legend>
          <p className="mb-3 text-lg font-bold" aria-hidden>Colors</p>
          <div className="flex flex-wrap gap-3">
            <label title="Any colour">
              <input type="radio" name="color" value="" defaultChecked={!values.color} className="peer sr-only" />
              <span className="chip block !px-3 !py-2">Any</span>
            </label>
            {filters.colors.map((c) => (
              <label key={c.name} title={c.name}>
                <input type="radio" name="color" value={c.name} defaultChecked={values.color === c.name} className="peer sr-only" aria-label={c.name} />
                <span className="block size-9 cursor-pointer rounded-full border border-black/20 peer-checked:ring-2 peer-checked:ring-black peer-checked:ring-offset-2" style={{ background: c.hex }} />
              </label>
            ))}
          </div>
        </fieldset>
        {group("Size", "size", filters.sizes.map((s) => ({ value: s, label: s })))}
        {group("Dress Style", "style", filters.styles)}
        <button className="btn w-full">Apply Filter</button>
        <Link href="/shop" className="block text-center text-sm underline">Clear all</Link>
      </form>
    </aside>
  );
}

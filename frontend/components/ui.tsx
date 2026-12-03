import Link from "next/link";
import { money } from "@/lib/format";
import type { ProductSummary, Totals } from "@/lib/types";

export function Stars({ rating, label = true }: { rating: number; label?: boolean }) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="relative inline-block whitespace-nowrap text-lg leading-none tracking-wider text-black/10" role="img" aria-label={`${rating} out of 5 stars`}>
        ★★★★★
        <span className="absolute inset-y-0 left-0 overflow-hidden text-[#ffc633]" style={{ width: `${(rating / 5) * 100}%` }}>★★★★★</span>
      </span>
      {label && <span>{rating.toFixed(1)}<span className="text-black/50">/5</span></span>}
    </div>
  );
}

export function Price({ price, originalPrice, large = false }: { price: number; originalPrice: number | null; large?: boolean }) {
  const off = originalPrice ? Math.round((1 - price / originalPrice) * 100) : 0;
  return (
    <div className={`flex flex-wrap items-center gap-2 font-bold ${large ? "text-3xl" : "text-xl md:text-2xl"}`}>
      <span>{money(price)}</span>
      {originalPrice && (
        <>
          <s className="text-black/30">{money(originalPrice)}</s>
          <span className="rounded-full bg-sale/10 px-3 py-1 text-xs font-medium text-sale">-{off}%</span>
        </>
      )}
    </div>
  );
}

export function ProductCard({ product }: { product: ProductSummary }) {
  return (
    <Link href={`/product/${product.slug}`} className="group block">
      <div className="overflow-hidden rounded-[20px] bg-[#f0eeed]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={product.image} alt={product.name} className="aspect-square w-full object-cover transition duration-300 group-hover:scale-105" />
      </div>
      <h3 className="mt-3 truncate font-bold md:text-lg">{product.name}</h3>
      <Stars rating={product.rating} />
      <div className="mt-1"><Price price={product.price} originalPrice={product.originalPrice} /></div>
    </Link>
  );
}

export function ProductGrid({ products }: { products: ProductSummary[] }) {
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-5">
      {products.map((p) => <ProductCard key={p.id} product={p} />)}
    </div>
  );
}

export function Breadcrumb({ trail }: { trail: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="border-t border-black/10 py-5 text-sm">
      <ol className="flex flex-wrap gap-2">
        <li><Link href="/" className="text-black/60">Home</Link></li>
        {trail.map((t) => (
          <li key={t.label} className="flex gap-2">
            <span className="text-black/40">›</span>
            {t.href ? <Link href={t.href} className="text-black/60">{t.label}</Link> : <span>{t.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function Summary({ totals }: { totals: Totals }) {
  const row = (label: string, value: string, tone = "") => (
    <div className="flex justify-between text-lg"><dt className="text-black/60">{label}</dt><dd className={`font-bold ${tone}`}>{value}</dd></div>
  );
  return (
    <dl className="space-y-4">
      {row("Subtotal", money(totals.subtotal))}
      {totals.discount > 0 && row(`Discount (-${totals.discountPercent}%)`, `-${money(totals.discount)}`, "text-sale")}
      {row("Delivery Fee", money(totals.deliveryFee))}
      <div className="flex justify-between border-t border-black/10 pt-4 text-xl"><dt>Total</dt><dd className="text-2xl font-bold">{money(totals.total)}</dd></div>
    </dl>
  );
}

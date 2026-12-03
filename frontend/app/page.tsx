import Link from "next/link";
import { ProductGrid, Stars } from "@/components/ui";
import { get } from "@/lib/server";
import type { Page, ProductSummary, Review } from "@/lib/types";

export const dynamic = "force-dynamic";

function Section({ title, products, href }: { title: string; products: ProductSummary[]; href: string }) {
  return (
    <section className="wrap border-b border-black/10 py-14">
      <h2 className="display mb-10 text-center text-3xl md:text-5xl">{title}</h2>
      <ProductGrid products={products} />
      <div className="mt-9 text-center"><Link href={href} className="btn-outline w-full md:w-56">View All</Link></div>
    </section>
  );
}

const styles = [
  { value: "casual", label: "Casual", image: "/products/courage-graphic-tshirt-orange.svg", span: "md:col-span-1" },
  { value: "formal", label: "Formal", image: "/products/classic-oxford-shirt-white.svg", span: "md:col-span-2" },
  { value: "party", label: "Party", image: "/products/evening-party-shirt-black.svg", span: "md:col-span-2" },
  { value: "gym", label: "Gym", image: "/products/pullover-gym-hoodie-olive.svg", span: "md:col-span-1" },
];

export default async function Home() {
  const [newest, popular, reviews] = await Promise.all([
    get<Page<ProductSummary>>("/products?sort=newest&limit=4"),
    get<Page<ProductSummary>>("/products?sort=popular&limit=4"),
    get<Review[]>("/reviews/featured"),
  ]);

  return (
    <>
      <section className="bg-hero">
        <div className="wrap grid items-center gap-8 pt-10 md:grid-cols-2 md:py-16">
          <div>
            <h1 className="display text-4xl leading-[0.95] md:text-6xl">Find clothes that matches your style</h1>
            <p className="mt-6 max-w-lg text-black/60">Browse through our diverse range of meticulously crafted garments, designed to bring out your individuality and cater to your sense of style.</p>
            <Link href="/shop" className="btn mt-8 w-full md:w-52">Shop Now</Link>
            <dl className="mt-10 flex flex-wrap gap-8">
              {[["200+", "International Brands"], ["2,000+", "High-Quality Products"], ["30,000+", "Happy Customers"]].map(([n, label]) => (
                <div key={label}><dt className="text-3xl font-bold md:text-4xl">{n}</dt><dd className="text-sm text-black/60">{label}</dd></div>
              ))}
            </dl>
          </div>
          <div className="grid grid-cols-2 gap-4" aria-hidden>
            {/* eslint-disable @next/next/no-img-element */}
            <img src="/products/one-life-graphic-tshirt-olive.svg" alt="" className="mt-10 w-full rounded-[28px] bg-white shadow-xl" />
            <img src="/products/relaxed-zip-hoodie-navy.svg" alt="" className="mb-10 w-full rounded-[28px] bg-white shadow-xl" />
          </div>
        </div>
        <ul className="mt-6 flex flex-wrap justify-center gap-x-14 gap-y-3 bg-black px-4 py-8 text-white md:mt-0">
          {["T-shirts", "Shirts", "Jeans", "Shorts", "Hoodies"].map((c) => (
            <li key={c}><Link href={`/shop?category=${c.toLowerCase()}`} className="display text-2xl">{c}</Link></li>
          ))}
        </ul>
      </section>

      <Section title="New Arrivals" products={newest.items} href="/shop?sort=newest" />
      <Section title="Top Selling" products={popular.items} href="/shop?sort=popular" />

      <section className="wrap mt-14">
        <div className="rounded-[40px] border border-black/10 px-5 py-10 md:px-16">
          <h2 className="display mb-10 text-center text-3xl md:text-5xl">Browse by dress style</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {styles.map((s) => (
              <Link key={s.value} href={`/shop?style=${s.value}`} className={`relative h-52 overflow-hidden rounded-[20px] bg-[#f0eeed] md:h-72 ${s.span}`}>
                <span className="relative z-10 block p-6 text-3xl font-bold">{s.label}</span>
                <img src={s.image} alt="" className="absolute -bottom-6 right-0 h-full" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap mt-20">
        <h2 className="display text-3xl md:text-5xl">Our happy customers</h2>
        <p className="mt-2 text-sm text-black/60">Sample reviews included with the demo data.</p>
        <div className="mt-8 flex snap-x gap-5 overflow-x-auto pb-3">
          {reviews.map((r) => (
            <figure key={r.id} className="card w-[85%] shrink-0 snap-start md:w-[390px]">
              <Stars rating={r.rating} label={false} />
              <figcaption className="mt-3 font-bold">{r.author}</figcaption>
              <blockquote className="mt-2 text-black/60">“{r.comment}”</blockquote>
              <p className="mt-3 text-sm text-black/40">{r.productName}</p>
            </figure>
          ))}
        </div>
      </section>
    </>
  );
}

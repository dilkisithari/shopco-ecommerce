import Link from "next/link";
import { FilterPanel } from "@/components/FilterPanel";
import { Breadcrumb, ProductCard } from "@/components/ui";
import { get } from "@/lib/server";
import type { Filters, Page, ProductSummary } from "@/lib/types";

export const metadata = { title: "Shop" };

const KEYS = ["category", "style", "color", "size", "q", "minPrice", "maxPrice", "onSale", "sort", "page"];
const SORTS = [["popular", "Most Popular"], ["newest", "Newest"], ["rating", "Top Rated"], ["price-asc", "Price: Low to High"], ["price-desc", "Price: High to Low"]];

export default async function Shop({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const raw = await searchParams;
  const values: Record<string, string> = {};
  for (const key of KEYS) {
    const value = raw[key];
    if (typeof value === "string" && value) values[key] = value;
  }
  // Ignore hand-edited values the API would reject.
  for (const key of ["minPrice", "maxPrice", "page"]) {
    if (values[key] && !/^\d{1,7}(\.\d{1,2})?$/.test(values[key])) delete values[key];
  }
  if (values.page && !/^\d+$/.test(values.page)) delete values.page;
  if (values.onSale && values.onSale !== "true") delete values.onSale;

  const query = (changes: Record<string, string>) => new URLSearchParams({ ...values, ...changes }).toString();
  const [filters, result] = await Promise.all([
    get<Filters>("/filters"),
    get<Page<ProductSummary>>(`/products?${query({ limit: "9" })}`),
  ]);
  const title = filters.styles.find((s) => s.value === values.style)?.label
    ?? filters.categories.find((c) => c.value === values.category)?.label
    ?? (values.q ? `Results for “${values.q}”` : values.onSale ? "On Sale" : "All Products");
  const sort = values.sort ?? "popular";

  return (
    <div className="wrap">
      <Breadcrumb trail={[{ label: title }]} />
      <div className="grid gap-5 lg:grid-cols-[295px_1fr]">
        <FilterPanel key={query({})} filters={filters} values={values} />
        <section>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h1 className="text-3xl font-bold">{title}</h1>
            <p className="text-sm text-black/60">{result.total} {result.total === 1 ? "product" : "products"}</p>
          </div>
          <nav aria-label="Sort" className="my-4 flex flex-wrap items-center gap-2 text-sm">
            <span className="text-black/60">Sort by:</span>
            {SORTS.map(([value, label]) => (
              <Link key={value} href={`/shop?${query({ sort: value, page: "1" })}`} aria-current={sort === value ? "true" : undefined}
                className={`rounded-full px-3 py-1.5 ${sort === value ? "bg-black text-white" : "bg-mist"}`}>{label}</Link>
            ))}
          </nav>
          {result.items.length === 0 ? (
            <div className="card py-16 text-center">
              <p className="text-black/60">No products match these filters.</p>
              <Link href="/shop" className="btn mt-5">Clear filters</Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-5">
              {result.items.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
          {result.totalPages > 1 && (
            <nav aria-label="Pagination" className="mt-8 flex items-center justify-between border-t border-black/10 pt-5">
              {result.page > 1 ? <Link href={`/shop?${query({ page: String(result.page - 1) })}`} className="btn-outline !px-5 !py-2">← Previous</Link> : <span />}
              <div className="flex gap-1">
                {Array.from({ length: result.totalPages }, (_, i) => i + 1).map((n) => (
                  <Link key={n} href={`/shop?${query({ page: String(n) })}`} aria-current={n === result.page ? "page" : undefined}
                    className={`grid size-9 place-items-center rounded-lg text-sm ${n === result.page ? "bg-mist font-bold" : "text-black/50"}`}>{n}</Link>
                ))}
              </div>
              {result.page < result.totalPages ? <Link href={`/shop?${query({ page: String(result.page + 1) })}`} className="btn-outline !px-5 !py-2">Next →</Link> : <span />}
            </nav>
          )}
        </section>
      </div>
    </div>
  );
}

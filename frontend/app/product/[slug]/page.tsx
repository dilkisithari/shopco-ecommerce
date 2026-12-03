import { ProductView } from "@/components/ProductView";
import { Reviews } from "@/components/Reviews";
import { Breadcrumb, ProductGrid } from "@/components/ui";
import { get } from "@/lib/server";
import type { ProductDetail, ProductSummary, Review } from "@/lib/types";

type Props = { params: Promise<{ slug: string }> };

export default async function Product({ params }: Props) {
  const slug = encodeURIComponent((await params).slug);
  const product = await get<ProductDetail>(`/products/${slug}`);
  const [reviews, related] = await Promise.all([
    get<Review[]>(`/products/${slug}/reviews`),
    get<ProductSummary[]>(`/products/${slug}/related`),
  ]);

  return (
    <div className="wrap">
      <Breadcrumb trail={[{ label: "Shop", href: "/shop" }, { label: product.categoryName, href: `/shop?category=${product.category}` }, { label: product.name }]} />
      <ProductView key={product.slug} product={product} />
      <Reviews slug={product.slug} reviews={reviews} />
      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="display mb-10 text-center text-3xl md:text-5xl">You might also like</h2>
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  );
}

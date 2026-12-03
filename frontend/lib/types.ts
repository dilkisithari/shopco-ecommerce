export type ProductSummary = {
  id: number; slug: string; name: string; price: number; originalPrice: number | null;
  rating: number; reviewCount: number; image: string;
};
export type Variant = { id: number; colorName: string; colorHex: string; size: string; stock: number; image: string };
export type ProductDetail = ProductSummary & {
  description: string; category: string; categoryName: string; style: string; variants: Variant[];
};
export type Page<T> = { items: T[]; page: number; limit: number; total: number; totalPages: number };
export type Option = { value: string; label: string };
export type Filters = { categories: Option[]; colors: { name: string; hex: string }[]; sizes: string[]; styles: Option[] };
export type Review = { id: number; author: string; rating: number; comment: string; createdAt: string; productName: string };
export type CartItem = { variantId: number; quantity: number };
export type Totals = { subtotal: number; discount: number; discountPercent: number; deliveryFee: number; total: number };
export type Line = {
  variantId: number; productSlug: string; productName: string; colorName: string; size: string;
  image: string; unitPrice: number; quantity: number; stock: number; lineTotal: number;
};
export type Quote = { items: Line[]; totals: Totals; promoCode: string | null; promoError: string | null };
export type User = { id: number; name: string; email: string };
export type Order = {
  orderNumber: string; status: string; createdAt: string; fullName: string; phone: string; address: string;
  city: string; postalCode: string; paymentMethod: string; subtotal: number; discount: number;
  deliveryFee: number; total: number; promoCode: string | null;
  items: { productSlug: string; productName: string; colorName: string; size: string; image: string; unitPrice: number; quantity: number }[];
};

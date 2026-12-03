"use client";

import { Breadcrumb, Summary } from "./ui";
import { useAuthed } from "./useAuthed";
import { date, money } from "@/lib/format";
import type { Order } from "@/lib/types";

export function OrderView({ number, placed }: { number: string; placed: boolean }) {
  const { data: order, error } = useAuthed<Order>(`/orders/${number}`, `/orders/${number}`);
  if (!order) return <p className="wrap py-16 text-black/60">{error || "Loading order…"}</p>;
  const percent = order.subtotal ? Math.round((order.discount / order.subtotal) * 100) : 0;

  return (
    <div className="wrap">
      <Breadcrumb trail={[{ label: "My orders", href: "/orders" }, { label: order.orderNumber }]} />
      {placed && <p role="status" className="mb-5 rounded-2xl bg-green-50 p-4 font-medium text-green-800">Thank you. Your order has been placed.</p>}
      <h1 className="display text-3xl">Order {order.orderNumber}</h1>
      <p className="mb-6 text-black/60">{date(order.createdAt)} · {order.status}</p>
      <div className="grid items-start gap-5 lg:grid-cols-[1.4fr_1fr]">
        <ul className="card space-y-4">
          {order.items.map((i) => (
            <li key={`${i.productSlug}-${i.colorName}-${i.size}`} className="flex gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={i.image} alt="" className="size-20 rounded-xl" />
              <div className="flex-1"><p className="font-bold">{i.productName}</p><p className="text-sm text-black/60">{i.colorName} · {i.size} · Qty {i.quantity}</p></div>
              <p className="font-bold">{money(i.unitPrice * i.quantity)}</p>
            </li>
          ))}
        </ul>
        <div className="card space-y-5">
          <Summary totals={{ ...order, discountPercent: percent }} />
          <div className="text-sm">
            <h2 className="font-bold">Delivering to</h2>
            <p className="text-black/60">{order.fullName}, {order.address}, {order.city} {order.postalCode}<br />{order.phone}<br />{order.paymentMethod === "COD" ? "Cash on delivery" : "Bank transfer"}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

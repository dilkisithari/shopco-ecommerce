"use client";

import Link from "next/link";
import { Breadcrumb } from "@/components/ui";
import { useAuthed } from "@/components/useAuthed";
import { date, money } from "@/lib/format";
import type { Order } from "@/lib/types";

export default function Orders() {
  const { data, error } = useAuthed<Order[]>("/orders", "/orders");
  return (
    <div className="wrap">
      <Breadcrumb trail={[{ label: "My orders" }]} />
      <h1 className="display mb-6 text-4xl">My orders</h1>
      {!data ? <p className="text-black/60">{error || "Loading…"}</p> : data.length === 0 ? (
        <p className="card">You have no orders yet. <Link href="/shop" className="underline">Start shopping</Link></p>
      ) : (
        <ul className="space-y-4">
          {data.map((o) => (
            <li key={o.orderNumber}>
              <Link href={`/orders/${o.orderNumber}`} className="card flex flex-wrap justify-between gap-3 hover:bg-black/5">
                <span className="font-bold">{o.orderNumber}</span>
                <span className="text-black/60">{date(o.createdAt)}</span>
                <span>{o.status}</span>
                <span className="font-bold">{money(o.total)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { api } from "@/lib/client";

const columns = [
  { title: "Shop", links: [["All products", "/shop"], ["New arrivals", "/shop?sort=newest"], ["On sale", "/shop?onSale=true"]] },
  { title: "Categories", links: [["T-shirts", "/shop?category=t-shirts"], ["Shirts", "/shop?category=shirts"], ["Jeans", "/shop?category=jeans"]] },
  { title: "Dress style", links: [["Casual", "/shop?style=casual"], ["Formal", "/shop?style=formal"], ["Gym", "/shop?style=gym"]] },
  { title: "Account", links: [["Sign in", "/login"], ["My orders", "/orders"], ["Cart", "/cart"]] },
];

export function Footer() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  async function subscribe(event: FormEvent) {
    event.preventDefault();
    try {
      const reply = await api<{ message: string }>("/newsletter", { body: { email } });
      setMessage(reply.message);
      setEmail("");
    } catch (e) {
      setMessage((e as Error).message);
    }
  }

  return (
    <footer className="mt-20 bg-mist pb-10">
      <div className="wrap">
        <div className="-translate-y-10 grid gap-6 rounded-[20px] bg-black px-6 py-8 text-white md:grid-cols-[1.6fr_1fr] md:px-14">
          <h2 className="display text-3xl md:text-4xl">Stay up to date about our latest offers</h2>
          <form onSubmit={subscribe} className="space-y-3 self-center">
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="field bg-white text-black" placeholder="Enter your email address" aria-label="Email address" />
            <button className="btn w-full bg-white !text-black hover:bg-neutral-200">Subscribe to Newsletter</button>
            <p role="status" className="text-sm text-white/70">{message}</p>
          </form>
        </div>
        <div className="grid grid-cols-2 gap-8 md:grid-cols-6">
          <div className="col-span-2">
            <p className="display text-3xl">SHOP.CO</p>
            <p className="mt-4 max-w-xs text-sm text-black/60">We have clothes that suit your style and which you are proud to wear. For women and men.</p>
          </div>
          {columns.map((c) => (
            <div key={c.title}>
              <h3 className="mb-4 font-medium uppercase tracking-widest">{c.title}</h3>
              <ul className="space-y-3 text-sm text-black/60">
                {c.links.map(([label, href]) => <li key={label}><Link href={href} className="hover:text-black">{label}</Link></li>)}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-10 border-t border-black/10 pt-5 text-sm text-black/60">SHOP.CO demo store. Products, prices and reviews are sample data. No real payments are taken.</p>
      </div>
    </footer>
  );
}

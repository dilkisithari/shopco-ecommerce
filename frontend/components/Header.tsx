"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useStore } from "./providers";

const links = [
  { href: "/shop", label: "Shop" },
  { href: "/shop?onSale=true", label: "On Sale" },
  { href: "/shop?sort=newest", label: "New Arrivals" },
  { href: "/shop?sort=popular", label: "Top Selling" },
];

function Search({ className }: { className: string }) {
  return (
    <form action="/shop" className={className} role="search">
      <input name="q" className="field" placeholder="Search for products..." aria-label="Search for products" maxLength={80} />
    </form>
  );
}

export function Header() {
  const { count, session, signOut } = useStore();
  const [banner, setBanner] = useState(true);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname]);

  return (
    <header>
      {banner && (
        <div className="relative bg-black px-8 py-2.5 text-center text-xs text-white md:text-sm">
          Use code <strong>WELCOME20</strong> for 20% off your order. <Link href="/shop" className="font-medium underline">Shop now</Link>
          <button onClick={() => setBanner(false)} className="absolute right-4 cursor-pointer" aria-label="Dismiss banner">✕</button>
        </div>
      )}
      <div className="wrap flex items-center gap-4 py-5 lg:gap-10">
        <button className="cursor-pointer text-2xl lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>☰</button>
        <Link href="/" className="display text-2xl md:text-3xl">SHOP.CO</Link>
        <nav className="hidden gap-6 whitespace-nowrap lg:flex">
          {links.map((l) => <Link key={l.label} href={l.href} className="hover:underline">{l.label}</Link>)}
        </nav>
        <Search className="hidden flex-1 md:block" />
        <div className="ml-auto flex items-center gap-4 text-sm">
          <Link href="/cart" className="relative" aria-label={`Cart, ${count} items`}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M2 3h3l2.5 12h11L21 7H6" /><circle cx="9" cy="20" r="1.3" /><circle cx="17" cy="20" r="1.3" /></svg>
            {count > 0 && <span className="absolute -right-2 -top-2 rounded-full bg-sale px-1.5 text-[11px] font-bold text-white">{count}</span>}
          </Link>
          {session ? (
            <>
              <Link href="/orders" className="font-medium">My orders</Link>
              <button onClick={signOut} className="cursor-pointer text-black/60">Sign out</button>
            </>
          ) : <Link href="/login" className="font-medium">Sign in</Link>}
        </div>
      </div>
      <div className="wrap md:hidden"><Search className="pb-4" /></div>
      {open && (
        <nav className="wrap flex flex-col gap-3 pb-4 lg:hidden">
          {links.map((l) => <Link key={l.label} href={l.href} onClick={() => setOpen(false)}>{l.label}</Link>)}
        </nav>
      )}
    </header>
  );
}

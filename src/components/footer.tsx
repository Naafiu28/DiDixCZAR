"use client";

import Link from "next/link";
import { DEMO, useShop } from "@/lib/store-context";

export function Footer() {
  const { store } = useShop();
  const { resources, categories } = store;
  return (
    <footer className="bg-deep text-chalk">
      <div className="webbing h-10 [--nylon:#2f3524]" aria-hidden="true" />
      <div className="wrap grid gap-10 pt-14 pb-12 md:grid-cols-[1.6fr_1fr_1fr]">
        <div>
          <p className="text-[clamp(2.4rem,6vw,4.6rem)] leading-none font-extrabold tracking-[-.04em] [font-stretch:125%]">{resources.storeName}</p>
          <p className="mt-4 max-w-[46ch] text-chalk/80">{DEMO ? "This is a demo store. Orders stay in your browser, and nothing is charged or sent." : resources.announcement}</p>
          {resources.whatsapp && <a className="link mt-4 inline-block" href={`https://wa.me/${resources.whatsapp}`}>Ask us on WhatsApp</a>}
        </div>
        <nav aria-label="Product types"><h2 className="mb-3 text-lg">Shop</h2><ul className="grid gap-2">{categories.map((c) => <li key={c}><Link className="hover:underline" href={`/shop?type=${encodeURIComponent(c)}`}>{c}</Link></li>)}</ul></nav>
        <nav aria-label="Help"><h2 className="mb-3 text-lg">Help</h2><ul className="grid gap-2">
          <li><Link className="hover:underline" href="/#delivery">Delivery and payment</Link></li><li><Link className="hover:underline" href="/orders">Your orders</Link></li><li><Link className="hover:underline" href="/manage">Manager</Link></li>
          <li><a className="hover:underline" href="https://github.com/Naafiu28/DiDixCZAR">Source code</a></li></ul></nav>
      </div>
    </footer>
  );
}

"use client";

import Link from "next/link";
import { bestSaving, money, running } from "@/lib/shop";
import { useShop } from "@/lib/store-context";
import { Hero } from "./hero";
import { ProductCard } from "./product-card";
import { Thumb, clothOf } from "./thumb";

const date = (day: string) => new Date(`${day}T12:00:00+06:00`).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "Asia/Dhaka" });
const to = (category: string) => `/shop?type=${encodeURIComponent(category)}`;

export function Home() {
  const { store } = useShop();
  const { products, categories, campaigns, cash } = store;
  const featured = [...products.filter((p) => p.featured), ...products.filter((p) => !p.featured)].slice(0, 8);
  const drops = running(campaigns);
  return (
    <>
      <Hero />
      <section className="wrap py-16 lg:py-24" aria-labelledby="types">
        <h2 id="types" className="mb-8 text-[clamp(1.9rem,3.4vw,3rem)]">What are you packing?</h2>
        <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
          {categories.map((c, i) => {
            const inside = products.filter((p) => p.category === c);
            const face = inside.find((p) => p.stock > 0) ?? inside[0];
            return (
              <li key={c} className="patch" style={{ "--thread": clothOf(c, categories), rotate: `${[-0.8, 0.6, -0.4, 0.9][i % 4]}deg` } as React.CSSProperties}>
                <Link href={to(c)} className="group relative block overflow-hidden bg-deep text-chalk">
                  {face && <Thumb product={face} view={i % 2 ? "angle" : "front"} className="aspect-square w-full !bg-transparent px-[8%] pt-[4%] pb-[24%]" />}
                  <span className="absolute inset-x-0 bottom-0 bg-deep px-4 py-3"><strong className="block text-[1.12rem] leading-tight group-hover:underline">{c}</strong><span className="text-chalk/80">{inside.length} {inside.length === 1 ? "product" : "products"}</span></span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
      <section className="overflow-hidden pb-20 lg:pb-28" aria-labelledby="picks">
        <div className="wrap">
          <div className="mb-9 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2"><h2 id="picks" className="text-[clamp(1.9rem,3.4vw,3rem)]">On the rack now</h2><Link href="/shop" className="link font-semibold">See all {products.length}</Link></div>
          <ul className="grid grid-cols-2 gap-x-7 gap-y-14 lg:grid-cols-4">{featured.map((p) => <li key={p.id}><ProductCard product={p} /></li>)}</ul>
        </div>
      </section>
      {drops.length > 0 && (
        <section className="bg-coyote py-16 lg:py-20" aria-labelledby="drops">
          <div className="wrap">
            <h2 id="drops" className="mb-8 text-[clamp(1.9rem,3.4vw,3rem)]">Until the tags run out</h2>
            <ul className="grid gap-6 md:grid-cols-3">
              {drops.map((c) => {
                const saving = bestSaving(products, c.category);
                return (
                  <li key={c.id} className="drop-shadow-[0_8px_8px_rgb(26_29_19/.3)]">
                    <Link href={to(c.category)} className="tag group block h-full bg-chalk p-7 pt-16">
                      <h3 className="text-[1.7rem] group-hover:underline">{c.title}</h3>
                      <p className="mt-2 text-lg">{c.text}</p>
                      <p className="mt-6 border-t-2 border-dashed border-ink/25 pt-4">{saving > 0 && <strong>Up to {saving}% off. </strong>}Ends {date(c.endsAt)}.</p>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}
      <section id="delivery" className="bg-deep py-16 text-chalk lg:py-24" aria-labelledby="delivery-title">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.3fr]">
          <div><h2 id="delivery-title" className="text-[clamp(1.9rem,3.4vw,3rem)]">What delivery costs</h2><p className="mt-4 max-w-[38ch] text-lg text-chalk/85">Pay with {cash.payments.map((p) => (p === "Cash on delivery" ? "cash when it arrives" : p)).join(", ").replace(/, ([^,]*)$/, " or $1")}.</p></div>
          <dl className="self-center text-[clamp(1.25rem,2.1vw,1.7rem)]">
            {[["Inside Dhaka", money(cash.dhakaFee, cash)], ["Anywhere else in Bangladesh", money(cash.outsideFee, cash)], ...(cash.freeFrom > 0 ? [[`Any order from ${money(cash.freeFrom, cash)}`, "Free"]] : [])].map(([where, price]) => (
              <div key={where} className="flex items-baseline justify-between gap-6 border-b-2 border-dashed border-chalk/30 py-4"><dt>{where}</dt><dd className="font-bold tabular-nums">{price}</dd></div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}

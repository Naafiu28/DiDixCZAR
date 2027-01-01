"use client";

import Link from "next/link";
import { useState } from "react";
import { shot } from "@/lib/asset";
import { MADE_TO_ORDER, money } from "@/lib/shop";
import { useShop } from "@/lib/store-context";
import type { Finish } from "@/lib/types";
import { AddToBag } from "./add-to-bag";
import { FinishPicker } from "./finish-picker";
import { Price } from "./price";
import { ProductCard } from "./product-card";
import { Runner3D } from "./runner-3d";
import { Thumb, clothOf } from "./thumb";
import { Turntable } from "./turntable";
import { button } from "./ui/button";

export function ProductView({ slug }: { slug: string }) {
  const { store, ready } = useShop();
  const [finish, setFinish] = useState<Finish>({ knit: "Stone", tab: "Blaze" });
  const product = store.products.find((p) => p.slug === slug);
  if (!product) {
    return <div className="wrap py-24"><h1 className="text-4xl">{ready ? "We don't sell this any more" : "Looking for it"}</h1>{ready && <Link href="/shop" className={button({ look: "dark", className: "mt-7" })}>Go to the shop</Link>}</div>;
  }
  const custom = product.id === MADE_TO_ORDER;
  const cloth = clothOf(product.category, store.categories);
  const more = [...store.products.filter((p) => p.category === product.category), ...store.products.filter((p) => p.category !== product.category)].filter((p) => p.id !== product.id).slice(0, 4);
  return (
    <>
      <div className="grid lg:grid-cols-[1.15fr_1fr]">
        <div style={{ background: cloth }} className="stitched flex min-h-[420px] items-center justify-center overflow-hidden">
          {custom ? <Runner3D finish={finish} className="h-[clamp(320px,70vw,720px)] w-full" />
            : product.turns ? <Turntable id={product.id} name={product.name} className="w-full max-w-[640px] p-[5%]" />
              : <Thumb product={product} className="aspect-[4/5] w-full max-w-[600px] !bg-transparent p-10" eager />}
        </div>
        <div className="wrap max-w-[620px] py-10 lg:mx-0 lg:px-14 lg:py-16">
          <p><Link href={`/shop?type=${encodeURIComponent(product.category)}`} className="link">{product.category}</Link></p>
          <h1 className="mt-3 text-[clamp(2.1rem,4vw,3.5rem)] tracking-[-.03em] [font-stretch:120%]">{product.name}</h1>
          <Price product={product} cash={store.cash} className="mt-3 text-[1.35rem]" />
          <p className="mt-5 mb-7 text-xl">{product.description}</p>
          {custom && <div className="mb-6 rounded-md bg-deep p-5 text-chalk"><FinishPicker finish={finish} onChange={setFinish} /></div>}
          <AddToBag product={product} finish={custom ? finish : undefined} key={product.id} />
          {product.details.length > 0 && <ul className="mt-9 grid gap-2.5 border-t-2 border-dashed border-ink/25 pt-6">{product.details.map((d) => <li key={d} className="grid grid-cols-[22px_1fr] before:mt-[.55em] before:h-1.5 before:w-3 before:bg-blaze">{d}</li>)}</ul>}
          <p className="mt-7 border-t-2 border-dashed border-ink/25 pt-6">Delivery is {money(store.cash.dhakaFee, store.cash)} in Dhaka and {money(store.cash.outsideFee, store.cash)} elsewhere{store.cash.freeFrom > 0 && `, free from ${money(store.cash.freeFrom, store.cash)}`}.</p>
        </div>
      </div>
      {product.turns && (
        <div className="grid grid-cols-3 gap-1 bg-field pt-1">
          {(["angle", "back", "detail"] as const).map((view) => <img key={view} src={shot(product.id, view)} alt={`${product.name}, ${view === "detail" ? "close up" : view === "angle" ? "from the side" : "back"}`} width={960} height={1200} loading="lazy" className={view === "detail" ? "aspect-square size-full object-cover" : "aspect-square size-full object-contain p-[6%]"} style={{ background: `color-mix(in srgb, ${cloth} 62%, #dfe3d3)` }} />)}
        </div>
      )}
      <section className="overflow-hidden" aria-labelledby="more"><div className="wrap py-16 lg:py-20"><h2 id="more" className="mb-9 text-[clamp(1.7rem,3vw,2.5rem)]">Packs well with</h2><ul className="grid grid-cols-2 gap-x-7 gap-y-12 lg:grid-cols-4">{more.map((p) => <li key={p.id}><ProductCard product={p} /></li>)}</ul></div></section>
    </>
  );
}

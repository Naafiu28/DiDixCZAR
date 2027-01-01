"use client";

import Link from "next/link";
import { useState } from "react";
import { MADE_TO_ORDER } from "@/lib/shop";
import { useShop } from "@/lib/store-context";
import type { Finish } from "@/lib/types";
import { AddToBag } from "./add-to-bag";
import { FinishPicker } from "./finish-picker";
import { Price } from "./price";
import { Runner3D } from "./runner-3d";

export function Hero() {
  const { store } = useShop();
  const [finish, setFinish] = useState<Finish>({ knit: "Stone", tab: "Blaze" });
  const runner = store.products.find((p) => p.id === MADE_TO_ORDER);
  return (
    <section className="rig overflow-hidden text-chalk" aria-label="Design your runner">
      <div className="wrap relative grid items-end gap-x-10 pt-10 pb-10 lg:min-h-[calc(100svh-72px)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:pt-14">
        <div className="relative z-10 self-start lg:pt-[5vh]">
          <h1 className="text-[clamp(2.9rem,6.9vw,7rem)] leading-[.95] font-extrabold tracking-[-.045em] [font-stretch:125%] text-balance">{store.resources.headline}</h1>
          <p className="mt-6 max-w-[40ch] text-xl">{store.resources.intro}</p>
          <Link href="/shop" className="link mt-5 inline-block text-lg font-semibold">See everything in the shop</Link>
        </div>
        <Runner3D finish={finish} className="h-[clamp(290px,62vw,640px)] max-lg:-mx-4 lg:absolute lg:top-[2%] lg:right-[-3%] lg:h-[76%] lg:w-[68%]" />
        {runner && (
          <div className="relative z-10 rounded-md bg-deep/92 p-6 lg:col-span-2 lg:flex lg:items-start lg:justify-between lg:gap-10 lg:p-7">
            <div className="mb-5 lg:mb-0"><h2 className="text-2xl"><Link href={`/p/${runner.slug}`} className="hover:underline">{runner.name}</Link></h2><Price product={runner} cash={store.cash} className="mt-1 text-lg" /></div>
            <FinishPicker finish={finish} onChange={setFinish} />
            <div className="mt-5 lg:mt-0"><AddToBag product={runner} finish={finish} dark inline /></div>
          </div>
        )}
      </div>
    </section>
  );
}

"use client";

import Link from "next/link";
import { useShop } from "@/lib/store-context";
import type { Product } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Price } from "./price";
import { Thumb, clothOf } from "./thumb";

export const linkTo = (p: Product) => (p.turns ? `/p/${p.slug}` : `/item?p=${p.slug}`);

export function ProductCard({ product, heading: Heading = "h3" }: { product: Product; heading?: "h2" | "h3" }) {
  const { store } = useShop();
  const cloth = clothOf(product.category, store.categories);
  const out = product.stock === 0;
  return (
    <article className="pouch group">
      <span className="webbing absolute inset-x-[-14px] top-0 h-[38px]" aria-hidden="true" />
      <span className="pouch-tab left-[16%]" aria-hidden="true" /><span className="pouch-tab right-[16%]" aria-hidden="true" />
      <Link href={linkTo(product)} className="pouch-face aspect-[4/5]" style={{ background: cloth }} tabIndex={-1} aria-hidden="true">
        <Thumb product={product} className={cn("size-full !bg-transparent", product.turns && "p-[7%]", out && "opacity-45")} />
        {(out || product.badge) && <span className="absolute bottom-[18px] left-[18px] rounded-[4px] bg-chalk px-2.5 py-1 font-semibold text-ink">{out ? "Sold out" : product.badge}</span>}
      </Link>
      <div className="px-1 pt-3.5">
        <Heading className="text-[1.16rem]"><Link href={linkTo(product)} className="decoration-blaze decoration-2 underline-offset-4 group-hover:underline">{product.name}</Link></Heading>
        <Price product={product} cash={store.cash} className="mt-1" />
      </div>
    </article>
  );
}

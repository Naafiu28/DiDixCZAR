import { shot, type Shot } from "@/lib/asset";
import { KNITS, TABS } from "@/lib/shop";
import type { Finish, Product } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Each product type has its own cloth, so a page of products is easy to scan. */
const CLOTH = ["#8b9179", "#3f4a3a", "#c9a24c", "#a47c4f", "#5c6b73", "#8a5a44"];
export const clothOf = (category: string, categories: string[]) => CLOTH[Math.max(0, categories.indexOf(category)) % CLOTH.length];

/** A product picture. Products added in the manager can use any picture address, or none. A picked finish shows as two swatches. */
export function Thumb({ product, view = "front", className, finish, eager }: { product: Product; view?: Shot; className?: string; finish?: Finish; eager?: boolean }) {
  const src = product.turns ? shot(product.id, view) : product.image;
  return (
    <span className={cn("relative grid place-items-center overflow-hidden bg-[#b9bfa6]", className)}>
      {src ? <img src={src} alt="" width={480} height={600} loading={eager ? "eager" : "lazy"} decoding="async" className={cn("size-full", product.turns ? "object-contain" : "object-cover")} />
        : <span className="p-3 text-center leading-tight font-semibold">{product.name}</span>}
      {finish && <span className="absolute bottom-1.5 left-1.5 flex overflow-hidden rounded-[3px] ring-2 ring-chalk"><i className="size-4" style={{ background: KNITS[finish.knit][0] }} /><i className="size-4" style={{ background: TABS[finish.tab] }} /></span>}
    </span>
  );
}

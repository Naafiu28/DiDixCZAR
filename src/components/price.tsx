import { money, priceOf } from "@/lib/shop";
import type { Cash, Product } from "@/lib/types";
import { cn } from "@/lib/utils";

export function Price({ product, cash, className }: { product: Product; cash: Cash; className?: string }) {
  return (
    <p className={cn("flex flex-wrap items-baseline gap-x-2.5", className)}>
      <strong className="text-[1.3em] font-bold">{money(priceOf(product), cash)}</strong>
      {product.salePrice !== undefined && <><span className="sr-only">instead of</span><s className="opacity-75">{money(product.price, cash)}</s></>}
    </p>
  );
}

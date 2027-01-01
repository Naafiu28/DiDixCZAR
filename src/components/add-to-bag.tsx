"use client";

import { useState } from "react";
import { useShop } from "@/lib/store-context";
import type { Finish, Product } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";
import { Choice } from "./ui/field";

/** Size, then the button. Shared by the product page and the runner on the home page. */
export function AddToBag({ product, finish, dark, inline }: { product: Product; finish?: Finish; dark?: boolean; inline?: boolean }) {
  const { add, setBagOpen, ready } = useShop();
  const [size, setSize] = useState("");
  const [problem, setProblem] = useState("");
  const out = product.stock === 0;
  const press = () => {
    if (product.sizes.length && !size) return setProblem("Choose a size first.");
    if (!add({ id: product.id, size, quantity: 1, ...(finish && { finish }) })) return setProblem("You already have all we have left in your bag.");
    setProblem("");
    setBagOpen(true);
  };
  return (
    <div className={cn("grid gap-4", inline && "lg:flex lg:flex-wrap lg:items-end lg:justify-end lg:gap-x-5")}>
      {product.sizes.length > 0 && <Choice legend="Size" name={`size-${product.id}`} dark={dark} value={size} onChange={(s) => { setSize(s); setProblem(""); }} options={product.sizes.map((s) => ({ value: s, label: s, disabled: out }))} />}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <Button onClick={press} disabled={out || !ready} className="min-w-44">{out ? "Sold out" : "Add to bag"}</Button>
        {!out && product.stock <= 10 && <p>Only {product.stock} left</p>}
      </div>
      <p role="alert" className={cn("w-full font-semibold empty:hidden", dark ? "text-[#ffb499]" : "text-alarm", inline && "lg:text-right")}>{problem}</p>
    </div>
  );
}

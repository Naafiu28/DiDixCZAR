"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useRouter, useSearchParams } from "next/navigation";
import { priceOf } from "@/lib/shop";
import { useShop } from "@/lib/store-context";
import type { Product } from "@/lib/types";
import { ProductCard } from "./product-card";
import { Button } from "./ui/button";
import { Choice, Input, Select } from "./ui/field";

const SORTS: Record<string, { name: string; by: (a: Product, b: Product) => number }> = {
  rack: { name: "As on the rack", by: () => 0 },
  low: { name: "Lowest price", by: (a, b) => priceOf(a) - priceOf(b) },
  high: { name: "Highest price", by: (a, b) => priceOf(b) - priceOf(a) },
  new: { name: "Newest", by: (a, b) => b.createdAt.localeCompare(a.createdAt) },
};

/** The filters live in the address, so a filtered page can be shared and the back button works. */
export function ShopView() {
  const { store } = useShop();
  const params = useSearchParams();
  const router = useRouter();
  const type = store.categories.includes(params.get("type") ?? "") ? params.get("type")! : "";
  const q = (params.get("q") ?? "").trim();
  const sort = SORTS[params.get("sort") ?? ""] ? params.get("sort")! : "rack";
  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value); else next.delete(key);
    router.replace(`/shop${next.size ? `?${next}` : ""}`, { scroll: false });
  };
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const found = store.products.filter((p) => (!type || p.category === type) && words.every((w) => `${p.name} ${p.category} ${p.description}`.toLowerCase().includes(w))).sort(SORTS[sort].by);
  return (
    <div className="overflow-hidden">
      <div className="wrap pt-10 pb-24 lg:pt-14">
        <h1 className="text-[clamp(2.3rem,5vw,4.2rem)] tracking-[-.03em] [font-stretch:122%]">{type || "Everything on the rack"}</h1>
        <div className="panel mt-7 mb-10 grid items-end gap-5 p-5 lg:grid-cols-[1fr_230px_220px]">
          <Choice legend="Type" name="type" value={type || "all"} onChange={(v) => set("type", v === "all" ? "" : v)} options={[{ value: "all", label: "All" }, ...store.categories.map((c) => ({ value: c, label: c }))]} />
          <Input label="Search" type="search" defaultValue={q} key={q ? "on" : "off"} onChange={(e) => set("q", e.target.value)} placeholder="Hoodie, flask" />
          <Select label="Sort by" value={sort} onChange={(e) => set("sort", e.target.value === "rack" ? "" : e.target.value)}>{Object.entries(SORTS).map(([key, s]) => <option key={key} value={key}>{s.name}</option>)}</Select>
        </div>
        <p role="status" className="sr-only">{found.length} products</p>
        {found.length ? (
          <ul className="grid grid-cols-2 gap-x-7 gap-y-14 md:grid-cols-3 lg:grid-cols-4">
            <AnimatePresence mode="popLayout" initial={false}>
              {found.map((p) => <motion.li key={p.id} layout exit={{ opacity: 0 }} transition={{ duration: 0.25 }}><ProductCard product={p} heading="h2" /></motion.li>)}
            </AnimatePresence>
          </ul>
        ) : (
          <div className="py-10"><p className="text-xl">Nothing here matches {q ? `“${q}”` : "that"}.</p><Button look="dark" className="mt-5" onClick={() => router.replace("/shop", { scroll: false })}>Show everything</Button></div>
        )}
      </div>
    </div>
  );
}

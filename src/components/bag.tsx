"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { describeLine, lineKey, money, priceOf, totals } from "@/lib/shop";
import { useShop } from "@/lib/store-context";
import { Thumb } from "./thumb";
import { Button, button } from "./ui/button";
import { Sheet } from "./ui/sheet";

export function Bag() {
  const { store, cart, bagOpen, setBagOpen, setQuantity } = useShop();
  const { count, subtotal } = totals(store, cart, "dhaka");
  const toGo = store.cash.freeFrom - subtotal;
  return (
    <Sheet open={bagOpen} onOpenChange={setBagOpen} title="Your bag" note={count ? `${count} ${count === 1 ? "item" : "items"}` : "Nothing in it yet"}>
      {count === 0 ? (
        <div className="px-6 py-4"><p className="max-w-[34ch]">Add something from the shop and it will wait for you here.</p><Link href="/shop" onClick={() => setBagOpen(false)} className={button({ look: "dark", className: "mt-6" })}>Go to the shop</Link></div>
      ) : (
        <>
          <ul className="flex-1 overflow-y-auto px-6">
            <AnimatePresence initial={false}>
              {cart.map((line) => {
                const p = store.products.find((x) => x.id === line.id)!;
                return (
                  <motion.li key={lineKey(line)} layout exit={{ opacity: 0, x: 60 }} transition={{ duration: 0.2 }} className="grid grid-cols-[84px_1fr_auto] gap-x-4 border-t border-ink/15 py-4">
                    <Thumb product={p} className="row-span-2 h-[104px] w-[84px] rounded-[4px]" finish={line.finish} />
                    <div><h3 className="text-[1.06rem]">{p.name}</h3><p className="text-moss">{describeLine(line)}</p></div>
                    <strong className="tabular-nums">{money(priceOf(p) * line.quantity, store.cash)}</strong>
                    <div className="col-span-2 flex items-center self-end">
                      <Button look="line" size="icon" className="size-10" aria-label={`One ${p.name} fewer`} onClick={() => setQuantity(line, line.quantity - 1)}>−</Button>
                      <span className="min-w-10 text-center font-semibold tabular-nums">{line.quantity}</span>
                      <Button look="line" size="icon" className="size-10" aria-label={`One more ${p.name}`} onClick={() => setQuantity(line, line.quantity + 1)}>+</Button>
                      <button type="button" className="link ml-auto" onClick={() => setQuantity(line, 0)}>Remove<span className="sr-only"> {p.name}</span></button>
                    </div>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
          <footer className="border-t-2 border-ink px-6 py-5">
            {store.cash.freeFrom > 0 && <p className="mb-3">{toGo > 0 ? `${money(toGo, store.cash)} more and delivery is free.` : "Delivery is free."}</p>}
            <p className="flex items-baseline justify-between text-lg"><span>Before delivery</span><strong className="text-2xl tabular-nums" data-subtotal>{money(subtotal, store.cash)}</strong></p>
            <Link href="/checkout" onClick={() => setBagOpen(false)} className={button({ className: "mt-4 w-full" })}>Check out</Link>
          </footer>
        </>
      )}
    </Sheet>
  );
}

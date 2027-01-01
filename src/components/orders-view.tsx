"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { describeLine, lineKey, money } from "@/lib/shop";
import { DEMO, useShop } from "@/lib/store-context";
import type { Cash, Order } from "@/lib/types";
import { button } from "./ui/button";

export const orderTime = (at: string) => new Date(at).toLocaleString("en-GB", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dhaka" });

export function OrderSlip({ order, cash, heading: Heading = "h2" }: { order: Order; cash: Cash; heading?: "h2" | "h3" }) {
  return (
    <article className="panel stitched p-7" data-order={order.code}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6"><Heading className="text-2xl">{order.code}</Heading><time dateTime={order.at} className="text-moss">{orderTime(order.at)}</time></div>
      <ul className="my-4">{order.lines.map((l) => <li key={lineKey(l)} className="flex justify-between gap-5 border-t border-ink/15 py-2.5"><span>{l.quantity} × {l.name}{describeLine(l) && <span className="text-moss">, {describeLine(l).replace("Size", "size")}</span>}</span><span className="tabular-nums">{money(l.price * l.quantity, cash)}</span></li>)}</ul>
      <p className="flex justify-between border-t-2 border-ink pt-3"><span>Delivery {order.zone === "dhaka" ? "in Dhaka" : "outside Dhaka"}</span><span className="tabular-nums">{order.delivery ? money(order.delivery, cash) : "Free"}</span></p>
      <p className="flex items-baseline justify-between text-lg"><span>{order.payment}</span><strong className="text-2xl tabular-nums" data-total>{money(order.total, cash)}</strong></p>
      <p className="mt-4 text-moss">{order.name}, {order.phone}<br />{order.address}</p>
    </article>
  );
}

export function OrdersView() {
  const { orders, store, ready } = useShop();
  const fresh = useSearchParams().get("new");
  const placed = orders.find((o) => o.code === fresh);
  return (
    <div className="wrap min-h-[60vh] max-w-[900px] py-12 lg:py-16">
      <h1 className="text-[clamp(2.2rem,4.6vw,3.8rem)] tracking-[-.03em] [font-stretch:120%]">{placed ? `Thank you, ${placed.name.split(" ")[0]}` : "Your orders"}</h1>
      {placed && <p className="mt-3 mb-8 text-xl">{DEMO ? "This is a demo, so nothing will be sent. In the real store the rider would call you first." : `We will call ${placed.phone} before the rider comes. Have ${money(placed.total, store.cash)} ready.`}</p>}
      {ready && !orders.length && <><p className="mt-4 text-xl">Orders you place on this device show up here.</p><Link href="/shop" className={button({ look: "dark", className: "mt-7" })}>Go to the shop</Link></>}
      <div className="mt-8 grid gap-6">{orders.map((o) => <OrderSlip key={o.code} order={o} cash={store.cash} />)}</div>
    </div>
  );
}

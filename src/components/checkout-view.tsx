"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { OrderProblem, describeLine, lineKey, money, priceOf, totals, type Field } from "@/lib/shop";
import { useShop } from "@/lib/store-context";
import type { Zone } from "@/lib/types";
import { Thumb } from "./thumb";
import { Button, button } from "./ui/button";
import { Choice, Input, TextArea } from "./ui/field";

export function CheckoutView() {
  const { store, cart, ready, place } = useShop();
  const { cash } = store;
  const router = useRouter();
  const [zone, setZone] = useState<Zone>("dhaka");
  const [payment, setPayment] = useState(cash.payments[0]);
  const [problem, setProblem] = useState<{ field: Field; message: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const sums = totals(store, cart, zone);
  const on = (field: Field) => (problem?.field === field ? problem.message : undefined);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    setBusy(true);
    setProblem(null);
    try {
      const order = await place({ name: String(values.get("name")), phone: String(values.get("phone")), address: String(values.get("address")), zone, payment });
      router.push(`/orders?new=${order.code}`);
    } catch (error) {
      const found = error instanceof OrderProblem ? error : new OrderProblem("lines", "The store did not answer. Check your connection and try again.");
      setProblem({ field: found.field, message: found.message });
      (form.elements.namedItem(found.field) as HTMLElement | null)?.focus?.();
      setBusy(false);
    }
  }

  if (!ready || (!cart.length && !busy)) {
    return <div className="wrap min-h-[60vh] py-20"><h1 className="text-[clamp(2.2rem,4.6vw,3.8rem)]">{ready ? "Your bag is empty" : "Check out"}</h1>{ready && <>{problem && <p role="alert" className="mt-4 font-semibold text-alarm">{problem.message}</p>}<Link href="/shop" className={button({ look: "dark", className: "mt-7" })}>Go to the shop</Link></>}</div>;
  }
  return (
    <form onSubmit={submit} noValidate className="wrap grid items-start gap-10 py-12 lg:grid-cols-[1.25fr_1fr] lg:gap-16 lg:py-16">
      <div>
        <h1 className="mb-8 text-[clamp(2.2rem,4.6vw,3.8rem)] tracking-[-.03em] [font-stretch:120%]">Check out</h1>
        <div className="grid gap-5">
          <Input label="Name" name="name" autoComplete="name" maxLength={120} problem={on("name")} />
          <Input label="Mobile number" name="phone" type="tel" autoComplete="tel" hint="The rider calls this number. Bangla digits are fine." problem={on("phone")} />
          <TextArea label="Address" name="address" autoComplete="street-address" maxLength={400} hint="House, road, area and district" problem={on("address")} />
          <Choice<Zone> legend="Where is it going?" name="zone" value={zone} onChange={setZone} options={[{ value: "dhaka", label: `Inside Dhaka, ${money(cash.dhakaFee, cash)}` }, { value: "outside", label: `Outside Dhaka, ${money(cash.outsideFee, cash)}` }]} />
          <div><Choice legend="How will you pay?" name="payment" value={payment} onChange={setPayment} options={cash.payments.map((p) => ({ value: p, label: p }))} />{on("payment") && <p role="alert" className="mt-1 font-semibold text-alarm">{on("payment")}</p>}</div>
        </div>
      </div>
      <section className="panel stitched p-7 lg:sticky lg:top-[96px]" aria-labelledby="sum">
        <h2 id="sum" className="text-2xl">Your order</h2>
        <ul className="my-4">{cart.map((line) => { const p = store.products.find((x) => x.id === line.id)!; return (
          <li key={lineKey(line)} className="grid grid-cols-[60px_1fr_auto] gap-4 border-t border-ink/15 py-3"><Thumb product={p} className="h-[72px] w-[60px] rounded-[4px]" finish={line.finish} /><div><p className="leading-tight font-semibold">{line.quantity} × {p.name}</p><p className="text-moss">{describeLine(line)}</p></div><span className="tabular-nums">{money(priceOf(p) * line.quantity, cash)}</span></li>); })}</ul>
        <dl className="grid grid-cols-[1fr_auto] gap-y-1 border-t-2 border-ink pt-4 tabular-nums [&>dd]:text-right">
          <dt>Items</dt><dd>{money(sums.subtotal, cash)}</dd><dt>Delivery</dt><dd data-delivery>{sums.delivery ? money(sums.delivery, cash) : "Free"}</dd>
          <dt className="pt-2 text-xl font-semibold">To pay</dt><dd className="pt-1 text-3xl font-bold" data-total>{money(sums.total, cash)}</dd>
        </dl>
        {on("lines") && <p role="alert" className="mt-4 font-semibold text-alarm">{on("lines")}</p>}
        <Button type="submit" disabled={busy} className="mt-5 w-full">{busy ? "Placing your order" : "Place order"}</Button>
      </section>
    </form>
  );
}

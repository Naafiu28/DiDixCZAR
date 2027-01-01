"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { money, priceOf, slugify } from "@/lib/shop";
import { DEMO, useShop } from "@/lib/store-context";
import type { Campaign, Order, Product, Store } from "@/lib/types";
import { cn } from "@/lib/utils";
import { OrderSlip } from "./orders-view";
import { Thumb } from "./thumb";
import { Button } from "./ui/button";
import { Input, Select, TextArea } from "./ui/field";

const TABS = ["Products", "Types", "Cash and delivery", "Campaigns", "Words", "Orders"] as const;
type Tab = (typeof TABS)[number];
type Edit = (change: (store: Store) => void) => void;
const today = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Dhaka" });
const newId = (kind: string) => `${kind}-${Date.now().toString(36)}`;

/** Keeps what was typed, also while it is half a number, and reports NaN for anything that is not one. */
function Amount({ value, onValue, ...props }: { value: number | undefined; onValue: (n: number | undefined) => void; label: string; hint?: string; optional?: boolean }) {
  const { optional, ...rest } = props;
  const [text, setText] = useState(value === undefined ? "" : String(value));
  useEffect(() => { if (value !== undefined && !Number.isNaN(value) && Number(text) !== value) setText(String(value)); }, [value]); // eslint-disable-line react-hooks/exhaustive-deps
  return <Input {...rest} inputMode="numeric" value={text} onChange={(e) => { const t = e.target.value; setText(t); onValue(t.trim() === "" ? (optional ? undefined : Number.NaN) : /^\d+$/.test(t.trim()) ? Number(t) : Number.NaN); }} />;
}

export function ManageView() {
  const { store, orders, ready, save, reset } = useShop();
  const [draft, setDraft] = useState<Store | null>(null);
  const [tab, setTab] = useState<Tab>("Products");
  const [password, setPassword] = useState("");
  const [inside, setInside] = useState(DEMO);
  const [all, setAll] = useState<Order[]>([]);
  const [message, setMessage] = useState<{ good: boolean; text: string } | null>(null);
  const now = draft ?? store;
  const dirty = draft !== null && JSON.stringify(draft) !== JSON.stringify(store);
  const edit: Edit = (change) => { const next = structuredClone(now); change(next); setDraft(next); setMessage(null); };

  async function signIn(event?: FormEvent) {
    event?.preventDefault();
    const response = await fetch(`${process.env.NEXT_PUBLIC_BASE ?? ""}/api/orders`, { headers: { authorization: `Bearer ${password}` } }).catch(() => null);
    const answer = await response?.json().catch(() => null);
    if (!response?.ok) return setMessage({ good: false, text: answer?.message ?? "The store did not answer." });
    setAll(answer);
    setInside(true);
    setMessage(null);
  }
  async function keep() {
    if (!draft) return;
    try { await save(draft, password); setDraft(null); setMessage({ good: true, text: "Saved. The store shows it now." }); } catch (error) { setMessage({ good: false, text: (error as Error).message }); }
  }
  if (!ready) return <div className="wrap min-h-[60vh] py-16"><h1 className="text-5xl">Manager</h1></div>;
  if (!inside) {
    return (
      <form onSubmit={signIn} className="wrap min-h-[60vh] max-w-[520px] py-16"><h1 className="mb-7 text-5xl">Manager</h1>
        <Input label="Manager password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} problem={message?.text} hint="The ADMIN_TOKEN that is set on the server" /><Button type="submit" className="mt-5">Open the manager</Button></form>
    );
  }
  return (
    <div className="wrap py-10 pb-32 lg:py-14">
      <h1 className="text-[clamp(2.2rem,4.6vw,3.8rem)] tracking-[-.03em] [font-stretch:120%]">Manager</h1>
      {DEMO && <p className="mt-3 max-w-[64ch]">Change anything here and look at the store. In this demo your changes stay in this browser. <button type="button" className="link" onClick={() => { reset(); setDraft(null); setMessage({ good: true, text: "Everything is back to how it started." }); }}>Start again</button></p>}
      <div role="tablist" aria-label="Parts of the store" className="mt-7 flex gap-1 overflow-x-auto border-b-2 border-ink">
        {TABS.map((t) => <button key={t} role="tab" type="button" aria-selected={tab === t} aria-controls="part" id={`tab-${t}`} onClick={() => setTab(t)} className="shrink-0 rounded-t-[5px] px-4 py-2.5 font-semibold hover:bg-black/10 aria-selected:bg-ink aria-selected:text-chalk">{t}</button>)}
      </div>
      <div role="tabpanel" id="part" aria-labelledby={`tab-${tab}`} className="pt-8">
        {tab === "Products" && <Products store={now} edit={edit} />}
        {tab === "Types" && <Types store={now} edit={edit} />}
        {tab === "Cash and delivery" && <CashPart store={now} edit={edit} />}
        {tab === "Campaigns" && <Campaigns store={now} edit={edit} />}
        {tab === "Words" && <Words store={now} edit={edit} />}
        {tab === "Orders" && <Orders orders={DEMO ? orders : all} store={store} refresh={DEMO ? undefined : () => signIn()} />}
      </div>
      <div className={cn("fixed inset-x-0 bottom-0 z-20 bg-deep text-chalk transition-transform", !dirty && !message && "translate-y-full")}>
        <div className="wrap flex min-h-[76px] flex-wrap items-center gap-x-6 gap-y-2 py-3">
          <p role="status" className={cn("basis-full sm:basis-0 sm:grow", message && !message.good && "font-semibold text-[#ffb499]")}>{message?.text ?? "You have changes that are not saved yet."}</p>
          {dirty ? <><Button look="quiet" onClick={() => { setDraft(null); setMessage(null); }}>Undo</Button><Button onClick={keep}>Save changes</Button></> : <Button look="quiet" onClick={() => setMessage(null)}>Close</Button>}
        </div>
      </div>
    </div>
  );
}

type Part = { store: Store; edit: Edit };
const Card = ({ children, className }: { children: ReactNode; className?: string }) => <div className={cn("panel p-6", className)}>{children}</div>;

function Products({ store, edit }: Part) {
  const [open, setOpen] = useState(store.products[0]?.id ?? "");
  const p = store.products.find((x) => x.id === open);
  const set = (change: Partial<Product>) => edit((s) => { const t = s.products.find((x) => x.id === open)!; Object.assign(t, change); for (const k of ["salePrice", "badge", "image"] as const) if (t[k] === undefined || t[k] === "") delete t[k]; });
  const addNew = () => {
    const id = newId("prod");
    edit((s) => { s.products.push({ id, slug: id, name: "New product", category: s.categories[0], price: 1000, stock: 10, featured: false, description: "", details: [], sizes: [], turns: false, createdAt: today() }); });
    setOpen(id);
  };
  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1.2fr_1fr]">
      <div className="min-w-0">
        <Button look="dark" size="sm" onClick={addNew}>Add a product</Button>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[520px] border-collapse text-left">
            <thead><tr className="text-moss"><th className="p-2 font-medium"><span className="sr-only">Picture</span></th><th className="p-2 font-medium">Product</th><th className="p-2 font-medium">Type</th><th className="p-2 text-right font-medium">Price</th><th className="p-2 text-right font-medium">Stock</th></tr></thead>
            <tbody>{store.products.map((x) => (
              <tr key={x.id} className={cn("border-t border-ink/15", x.id === open && "bg-chalk")}>
                <td className="p-2"><Thumb product={x} className="h-[60px] w-[50px] rounded-[3px] text-[9px]" /></td><td className="p-2"><button type="button" className="link text-left font-semibold" aria-current={x.id === open ? "true" : undefined} onClick={() => setOpen(x.id)}>{x.name}</button></td>
                <td className="p-2">{x.category}</td><td className="p-2 text-right tabular-nums">{money(priceOf(x) || 0, store.cash)}</td><td className={cn("p-2 text-right tabular-nums", x.stock === 0 && "font-semibold text-alarm")}>{Number.isNaN(x.stock) ? "" : x.stock}</td>
              </tr>))}</tbody>
          </table>
        </div>
      </div>
      {p && (
        <Card key={p.id} className="lg:sticky lg:top-[96px]">
          <h2 className="mb-5 text-2xl">{p.name}</h2>
          <div className="grid grid-cols-2 gap-4">
            <Input wrap="col-span-2" label="Name" value={p.name} onChange={(e) => set({ name: e.target.value, ...(!p.turns && { slug: `${slugify(e.target.value)}-${p.id.slice(-4)}` }) })} />
            <Select label="Type" value={p.category} onChange={(e) => set({ category: e.target.value })}>{store.categories.map((c) => <option key={c}>{c}</option>)}</Select>
            <Amount label="In stock" value={p.stock} onValue={(n) => set({ stock: n ?? Number.NaN })} />
            <Amount label="Price" value={p.price} onValue={(n) => set({ price: n ?? Number.NaN })} />
            <Amount label="Sale price" optional value={p.salePrice} onValue={(n) => set({ salePrice: n })} hint="Leave empty for no sale" />
            <Input wrap="col-span-2" label="Sizes" value={p.sizes.join(", ")} onChange={(e) => set({ sizes: e.target.value ? e.target.value.split(",").map((s) => s.trimStart()) : [] })} onBlur={() => set({ sizes: [...new Set(p.sizes.map((s) => s.trim()).filter(Boolean))] })} hint="Separate them with commas" />
            <TextArea wrap="col-span-2" label="Description" value={p.description} onChange={(e) => set({ description: e.target.value })} />
            <Input label="Label on the picture" value={p.badge ?? ""} maxLength={20} onChange={(e) => set({ badge: e.target.value })} />
            {!p.turns && <Input label="Picture address" value={p.image ?? ""} placeholder="https://" onChange={(e) => set({ image: e.target.value.trim() })} />}
            <label className="col-span-2 flex items-center gap-3 font-semibold"><input type="checkbox" className="size-5 accent-ink" checked={p.featured} onChange={(e) => set({ featured: e.target.checked })} />Show it first on the home page</label>
          </div>
          <button type="button" className="link mt-6 text-alarm" onClick={() => { edit((s) => { s.products = s.products.filter((x) => x.id !== p.id); }); setOpen(store.products.find((x) => x.id !== p.id)?.id ?? ""); }}>Take it out of the store</button>
        </Card>
      )}
    </div>
  );
}

function Types({ store, edit }: Part) {
  const [name, setName] = useState("");
  const free = name.trim() !== "" && !store.categories.includes(name.trim());
  return (
    <Card className="max-w-[640px]">
      <ul>{store.categories.map((c, i) => {
        const used = store.products.filter((p) => p.category === c).length;
        return (
          <li key={i} className="flex items-end gap-4 border-b border-ink/15 py-4 first:pt-0">
            <Input wrap="flex-1" label={`Type ${i + 1}`} value={c} hint={`${used} ${used === 1 ? "product" : "products"}`} onChange={(e) => edit((s) => { const to = e.target.value; s.categories[i] = to; for (const p of s.products) if (p.category === c) p.category = to; for (const x of s.campaigns) if (x.category === c) x.category = to; })} />
            <Button look="line" size="sm" className="mb-7" disabled={used > 0 || store.categories.length === 1} title={used ? "Move its products to another type first" : undefined} onClick={() => edit((s) => { s.categories.splice(i, 1); s.campaigns = s.campaigns.filter((x) => x.category !== c); })}>Remove<span className="sr-only"> {c}</span></Button>
          </li>
        );
      })}</ul>
      <form className="mt-5 flex items-end gap-4" onSubmit={(e) => { e.preventDefault(); if (!free) return; edit((s) => { s.categories.push(name.trim()); }); setName(""); }}><Input wrap="flex-1" label="New type" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} /><Button type="submit" look="dark" disabled={!free}>Add type</Button></form>
    </Card>
  );
}

function CashPart({ store, edit }: Part) {
  const c = store.cash;
  return (
    <Card className="grid max-w-[640px] grid-cols-2 gap-5">
      <Amount label="Delivery inside Dhaka" value={c.dhakaFee} onValue={(n) => edit((s) => { s.cash.dhakaFee = n ?? Number.NaN; })} />
      <Amount label="Delivery outside Dhaka" value={c.outsideFee} onValue={(n) => edit((s) => { s.cash.outsideFee = n ?? Number.NaN; })} />
      <Amount label="Free delivery from" value={c.freeFrom} onValue={(n) => edit((s) => { s.cash.freeFrom = n ?? Number.NaN; })} hint="0 means delivery is never free" />
      <Input label="Currency sign" value={c.currency} maxLength={4} onChange={(e) => edit((s) => { s.cash.currency = e.target.value; })} />
      <Input wrap="col-span-2" label="Ways to pay" value={c.payments.join(", ")} hint="Separate them with commas" onChange={(e) => edit((s) => { s.cash.payments = e.target.value ? e.target.value.split(",").map((x) => x.trimStart()) : []; })} onBlur={() => edit((s) => { s.cash.payments = [...new Set(s.cash.payments.map((x) => x.trim()).filter(Boolean))]; })} />
    </Card>
  );
}

function Campaigns({ store, edit }: Part) {
  const set = (id: string, change: Partial<Campaign>) => edit((s) => { Object.assign(s.campaigns.find((c) => c.id === id)!, change); });
  return (
    <div className="grid gap-5">
      <div><Button look="dark" size="sm" onClick={() => edit((s) => { s.campaigns.push({ id: newId("cmp"), title: "New campaign", text: "", category: s.categories[0], endsAt: today() }); })}>Add a campaign</Button></div>
      <div className="grid gap-5 lg:grid-cols-2">{store.campaigns.map((c) => (
        <Card key={c.id} className="grid grid-cols-2 gap-4">
          <Input wrap="col-span-2" label="Title" value={c.title} maxLength={60} onChange={(e) => set(c.id, { title: e.target.value })} /><Input wrap="col-span-2" label="One line about it" value={c.text} maxLength={120} onChange={(e) => set(c.id, { text: e.target.value })} />
          <Select label="Leads to" value={c.category} onChange={(e) => set(c.id, { category: e.target.value })}>{store.categories.map((x) => <option key={x}>{x}</option>)}</Select><Input label="Last day" type="date" value={c.endsAt} onChange={(e) => e.target.value && set(c.id, { endsAt: e.target.value })} hint="It leaves the home page after this day" />
          <button type="button" className="link col-span-2 justify-self-start text-alarm" onClick={() => edit((s) => { s.campaigns = s.campaigns.filter((x) => x.id !== c.id); })}>Remove campaign</button>
        </Card>))}</div>
    </div>
  );
}

function Words({ store, edit }: Part) {
  const r = store.resources;
  const field = (key: keyof Store["resources"], label: string, hint?: string, max = 60) => <Input label={label} hint={hint} value={r[key]} maxLength={max} onChange={(e) => edit((s) => { s.resources[key] = key === "whatsapp" ? e.target.value.replace(/\D/g, "") : e.target.value; })} />;
  return (
    <Card className="grid max-w-[640px] gap-5">
      {field("storeName", "Store name")}{field("headline", "Headline on the home page")}
      <TextArea label="Words under the headline" value={r.intro} maxLength={220} onChange={(e) => edit((s) => { s.resources.intro = e.target.value; })} />
      {field("announcement", "Note in the menu and the footer", undefined, 120)}{field("whatsapp", "WhatsApp number", "With country code, such as 8801712345678. Leave it empty to hide the link.", 15)}
    </Card>
  );
}

function Orders({ orders, store, refresh }: { orders: Order[]; store: Store; refresh?: () => void }) {
  const sum = orders.reduce((n, o) => n + o.total, 0);
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center gap-5"><p className="text-xl">{orders.length ? `${orders.length} ${orders.length === 1 ? "order" : "orders"}, ${money(sum, store.cash)} in total` : "No orders yet."}</p>{refresh && <Button look="line" size="sm" onClick={refresh}>Look again</Button>}</div>
      <div className="grid gap-5 lg:grid-cols-2">{orders.map((o) => <OrderSlip key={o.code} order={o} cash={store.cash} />)}</div>
    </>
  );
}

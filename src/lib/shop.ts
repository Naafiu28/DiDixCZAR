// The rules of the store. The server and the browser demo both run this file, so they cannot disagree about a price.
import type { Campaign, CartLine, Cash, Finish, Order, OrderInput, Product, Store, Zone } from "./types.ts";

export const MAX_PER_LINE = 10;
export const KNITS: Record<string, [upper: string, overlay: string]> = {
  Stone: ["#8f9488", "#5c6355"],
  Ranger: ["#4d5638", "#2f3524"],
  Coyote: ["#a8835a", "#6b4f33"],
  Coal: ["#33352f", "#191a17"],
  Chalk: ["#dedbd0", "#a9a798"],
};
export const TABS: Record<string, string> = { Blaze: "#ff5a1f", Signal: "#f4c414", Sky: "#3f9fd8", Rose: "#e2476f" };
/** The one product that can be ordered in any knit and tab colour. */
export const MADE_TO_ORDER = "prod-101";

export const priceOf = (p: Product) => p.salePrice ?? p.price;
export const money = (amount: number, cash: Pick<Cash, "currency">) => `${cash.currency}${Math.round(amount).toLocaleString("en-US")}`;
export const lineKey = (l: CartLine) => [l.id, l.size, l.finish?.knit, l.finish?.tab].filter(Boolean).join("|");
export const describeLine = (l: CartLine) => [l.size && `Size ${l.size}`, l.finish && `${l.finish.knit} knit, ${l.finish.tab.toLowerCase()} tab`].filter(Boolean).join(", ");

function cleanFinish(id: string, finish: unknown): Finish | undefined {
  const f = finish as Finish | undefined;
  return id === MADE_TO_ORDER && f && f.knit in KNITS && f.tab in TABS ? { knit: f.knit, tab: f.tab } : undefined;
}

/** Drops anything that is not a real product, size or quantity, and never lets a product go past its stock. */
export function cleanCart(cart: unknown, products: Product[]): CartLine[] {
  const out = new Map<string, CartLine>();
  const left = new Map(products.map((p) => [p.id, p.stock]));
  for (const raw of Array.isArray(cart) ? cart : []) {
    const p = products.find((x) => x.id === raw?.id);
    const asked = Math.trunc(Number(raw?.quantity));
    if (!p || !(asked > 0) || (p.sizes.length ? !p.sizes.includes(raw.size) : raw.size)) continue;
    const line: CartLine = { id: p.id, size: raw.size ?? "", quantity: 0 };
    const finish = cleanFinish(p.id, raw.finish);
    if (finish) line.finish = finish;
    const had = out.get(lineKey(line))?.quantity ?? 0;
    const quantity = Math.min(MAX_PER_LINE - had, asked, left.get(p.id) ?? 0);
    if (quantity <= 0) continue;
    left.set(p.id, (left.get(p.id) ?? 0) - quantity);
    out.set(lineKey(line), { ...line, quantity: had + quantity });
  }
  return [...out.values()];
}

export function totals(store: Store, cart: CartLine[], zone: Zone) {
  const find = (id: string) => store.products.find((p) => p.id === id);
  const subtotal = cart.reduce((sum, l) => sum + priceOf(find(l.id)!) * l.quantity, 0);
  const count = cart.reduce((sum, l) => sum + l.quantity, 0);
  const free = count === 0 || (store.cash.freeFrom > 0 && subtotal >= store.cash.freeFrom);
  const delivery = free ? 0 : zone === "dhaka" ? store.cash.dhakaFee : store.cash.outsideFee;
  return { count, subtotal, delivery, total: subtotal + delivery };
}

/** Accepts 01XXXXXXXXX, +8801XXXXXXXXX and Bangla digits. Returns the 11 digits, or null. */
export function readPhone(text: unknown): string | null {
  const latin = String(text ?? "").replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d))).replace(/[\s().-]/g, "");
  return latin.match(/^(?:\+?88)?(01[3-9]\d{8})$/)?.[1] ?? null;
}

export type Field = "name" | "phone" | "address" | "payment" | "lines";
export class OrderProblem extends Error {
  field: Field;
  constructor(field: Field, message: string) {
    super(message);
    this.field = field;
  }
}

const LETTERS = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
const newCode = () => `DX-${Array.from(crypto.getRandomValues(new Uint32Array(6)), (n) => LETTERS[n % LETTERS.length]).join("")}`;

/** Checks an order against the store's own prices and stock. Any total sent by the browser is ignored. */
export function makeOrder(store: Store, input: Partial<OrderInput>, now = new Date()): Order {
  const text = (value: unknown, max: number) => String(value ?? "").trim().slice(0, max);
  const name = text(input.name, 120);
  const address = text(input.address, 400);
  const phone = readPhone(input.phone);
  const zone: Zone = input.zone === "outside" ? "outside" : "dhaka";
  if (name.length < 3) throw new OrderProblem("name", "Enter the name the rider should ask for.");
  if (!phone) throw new OrderProblem("phone", "Enter an 11-digit mobile number that starts with 01.");
  if (address.length < 8) throw new OrderProblem("address", "Add the house, road, area and district.");
  if (!store.cash.payments.includes(String(input.payment))) throw new OrderProblem("payment", "Choose how you want to pay.");
  const asked = Array.isArray(input.lines) ? input.lines : [];
  const lines = cleanCart(asked, store.products);
  if (!lines.length) throw new OrderProblem("lines", "Your bag is empty, or everything in it has sold out.");
  const wanted = asked.reduce((n, l) => n + Math.trunc(Number(l?.quantity) || 0), 0);
  const sums = totals(store, lines, zone);
  if (sums.count < wanted) throw new OrderProblem("lines", "Some of this has just sold out. We have updated your bag, please check it.");
  const priced = lines.map((l) => {
    const p = store.products.find((x) => x.id === l.id)!;
    return { ...l, name: p.name, price: priceOf(p) };
  });
  return { code: newCode(), at: now.toISOString(), name, phone, address, zone, payment: String(input.payment), lines: priced, subtotal: sums.subtotal, delivery: sums.delivery, total: sums.total };
}

export function takeStock(store: Store, order: Order): Store {
  const sold = new Map<string, number>();
  for (const l of order.lines) sold.set(l.id, (sold.get(l.id) ?? 0) + l.quantity);
  return { ...store, products: store.products.map((p) => (sold.has(p.id) ? { ...p, stock: p.stock - sold.get(p.id)! } : p)) };
}

/** Campaigns end by themselves on their last day, in Dhaka time. */
export const running = (campaigns: Campaign[], now = new Date()) => campaigns.filter((c) => Date.parse(`${c.endsAt}T23:59:59+06:00`) >= now.getTime());

/** The largest saving on any product of a type, so a campaign can never promise more than the prices show. */
export function bestSaving(products: Product[], category: string): number {
  return Math.max(0, ...products.filter((p) => p.category === category && p.salePrice).map((p) => Math.floor((1 - p.salePrice! / p.price) * 100)));
}

export const slugify = (name: string) => name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "item";

/** Reads a store that came from a form, a file or storage. Returns the store, or the reason it cannot be used. */
export function checkStore(raw: unknown): { store: Store; problem?: undefined } | { store?: undefined; problem: string } {
  const s = raw as Store;
  const bad = (problem: string) => ({ problem });
  const amount = (n: unknown) => typeof n === "number" && Number.isFinite(n) && n >= 0 && n <= 10_000_000;
  if (!s || !Array.isArray(s.products) || !Array.isArray(s.categories) || !Array.isArray(s.campaigns) || !s.cash || !s.resources) return bad("This is not a complete store.");
  if (!s.categories.length || s.categories.some((c) => typeof c !== "string" || !c.trim())) return bad("Keep at least one product type, and give each one a name.");
  if (new Set(s.categories).size !== s.categories.length) return bad("Two product types have the same name.");
  if (![s.cash.dhakaFee, s.cash.outsideFee, s.cash.freeFrom].every(amount)) return bad("Delivery prices must be 0 or more.");
  if (!s.cash.currency?.trim()) return bad("Add a currency sign.");
  if (!Array.isArray(s.cash.payments) || !s.cash.payments.length) return bad("Keep at least one way to pay.");
  if (s.resources.whatsapp && !/^\d{8,15}$/.test(s.resources.whatsapp)) return bad("The WhatsApp number needs its country code and only digits, such as 8801712345678.");
  const seen = new Set<string>();
  for (const p of s.products) {
    const name = String(p?.name ?? "").trim();
    if (!p?.id || !name) return bad("Every product needs a name.");
    if (seen.has(p.id) || seen.has(`/${p.slug}`)) return bad(`There are two products called ${name}.`);
    seen.add(p.id).add(`/${p.slug}`);
    if (!amount(p.price) || p.price === 0) return bad(`${name} needs a price.`);
    if (p.salePrice !== undefined && (!amount(p.salePrice) || p.salePrice >= p.price)) return bad(`The sale price of ${name} must be lower than its price.`);
    if (!Number.isInteger(p.stock) || p.stock < 0) return bad(`The stock of ${name} must be a whole number.`);
    if (!s.categories.includes(p.category)) return bad(`${name} has a type that no longer exists. Choose another one.`);
    if (!Array.isArray(p.sizes) || !Array.isArray(p.details)) return bad(`${name} is missing its sizes.`);
    if (p.image && !/^(https:\/\/|data:image\/)/.test(p.image)) return bad(`The picture of ${name} must be an https address.`);
  }
  return { store: s };
}

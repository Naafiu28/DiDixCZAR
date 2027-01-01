import assert from "node:assert/strict";
import { test } from "node:test";
import { SEED } from "../src/lib/seed.ts";
import { OrderProblem, bestSaving, checkStore, cleanCart, makeOrder, readPhone, running, takeStock, totals } from "../src/lib/shop.ts";

const line = (id: string, size = "", quantity = 1) => ({ id, size, quantity });
const buyer = { name: "Tania Rahman", phone: "01712345678", address: "House 4, Road 5, Mirpur, Dhaka", zone: "dhaka" as const, payment: "bKash" };
const problem = (work: () => unknown) => {
  try { work(); } catch (e) { if (e instanceof OrderProblem) return e.field; throw e; }
  return "none";
};

test("the seed is a valid store", () => assert.equal(checkStore(SEED).problem, undefined));

test("delivery: ৳70 in Dhaka, ৳130 outside, free from ৳3,000", () => {
  assert.deepEqual(totals(SEED, [line("prod-401")], "dhaka"), { count: 1, subtotal: 750, delivery: 70, total: 820 });
  assert.equal(totals(SEED, [line("prod-401")], "outside").total, 880);
  assert.equal(totals(SEED, [line("prod-401", "", 4)], "outside").delivery, 0);
});

test("a tampered bag is cleaned, and never goes past the stock", () => {
  const cart = [null, line("nope"), line("prod-201", "XXXL"), line("prod-401", "M"), line("prod-202", "M", 7), line("prod-202", "L", 7), { ...line("prod-101", "42"), finish: { knit: "Gold", tab: "Blaze" } }];
  assert.deepEqual(cleanCart(cart, SEED.products), [line("prod-202", "M", 7), line("prod-202", "L", 2), line("prod-101", "42")]);
});

test("the same runner in two colours is two lines", () => {
  const runner = (knit: string) => ({ ...line("prod-101", "42"), finish: { knit, tab: "Blaze" } });
  assert.equal(cleanCart([runner("Stone"), runner("Coal"), runner("Coal")], SEED.products).length, 2);
});

test("the store sets the price, whatever the browser sends", () => {
  const order = makeOrder(SEED, { ...buyer, lines: [{ ...line("prod-201", "L", 2), price: 1 } as never], total: 1 } as never);
  assert.deepEqual([order.subtotal, order.delivery, order.total], [3300, 0, 3300]);
  assert.match(order.code, /^DX-[2-9A-Z]{6}$/);
  assert.equal(takeStock(SEED, order).products.find((p) => p.id === "prod-201")!.stock, 23);
});

test("incomplete orders say which field to fix", () => {
  const lines = [line("prod-401")];
  assert.equal(problem(() => makeOrder(SEED, { ...buyer, lines, name: "  " })), "name");
  assert.equal(problem(() => makeOrder(SEED, { ...buyer, lines, phone: "12345" })), "phone");
  assert.equal(problem(() => makeOrder(SEED, { ...buyer, lines, address: "Dhaka" })), "address");
  assert.equal(problem(() => makeOrder(SEED, { ...buyer, lines, payment: "IOU" })), "payment");
  assert.equal(problem(() => makeOrder(SEED, { ...buyer, lines: [] })), "lines");
  assert.equal(problem(() => makeOrder(SEED, { ...buyer, lines: [line("prod-202", "M", 10)] })), "lines");
  assert.equal(problem(() => makeOrder(SEED, { ...buyer, lines })), "none");
});

test("mobile numbers", () => assert.deepEqual(["01712345678", "+880 1712-345678", "০১৭১২৩৪৫৬৭৮", "0171234567", ""].map(readPhone), ["01712345678", "01712345678", "01712345678", null, null]));

test("campaigns end on their last day in Dhaka and never promise too much", () => {
  assert.equal(running(SEED.campaigns, new Date("2027-01-31T17:00:00Z")).length, 3);
  assert.equal(running(SEED.campaigns, new Date("2027-01-31T18:30:00Z")).length, 2);
  assert.equal(bestSaving(SEED.products, "Winter Corner"), 21);
  assert.equal(bestSaving(SEED.products, "Empty"), 0);
});

test("the manager cannot save a broken store", () => {
  const change = (edit: (s: typeof SEED) => void) => { const s = structuredClone(SEED); edit(s); return checkStore(s).problem ?? ""; };
  assert.match(change((s) => { s.products[0].salePrice = 9999; }), /lower than its price/);
  assert.match(change((s) => { s.products[0].stock = -1; }), /whole number/);
  assert.match(change((s) => { s.categories = s.categories.slice(1); }), /no longer exists/);
  assert.match(change((s) => { s.products[1].slug = s.products[0].slug; }), /two products/);
  assert.match(change((s) => { s.cash.dhakaFee = Number.NaN; }), /0 or more/);
  assert.match(change((s) => { s.products[0].image = "javascript:alert(1)"; }), /https/);
  assert.match(change((s) => { s.resources.whatsapp = "call me"; }), /country code/);
  assert.match(checkStore("hello").problem ?? "", /not a complete store/);
});

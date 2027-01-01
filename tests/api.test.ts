// Talks to a running server over HTTP. CI starts one on top of a real PostgreSQL:  API=http://localhost:3000 ADMIN_TOKEN=... npm run test:api
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Order, Store } from "../src/lib/types.ts";

const API = process.env.API ?? "http://localhost:3000";
const manager = { authorization: `Bearer ${process.env.ADMIN_TOKEN}` };
const call = async (path: string, method = "GET", body?: unknown, headers: Record<string, string> = {}) => {
  const res = await fetch(`${API}/api/${path}`, { method, body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body), headers: { "content-type": "application/json", ...headers } });
  return { status: res.status, body: await res.json() };
};
const store = async () => (await call("store")).body as Store;
const stock = async (id: string) => (await store()).products.find((p) => p.id === id)!.stock;
const order = (id: string, quantity: number, size = "", more = {}) => ({ name: "Tania Rahman", phone: "01712345678", address: "House 4, Road 5, Mirpur, Dhaka", zone: "outside", payment: "bKash", lines: [{ id, size, quantity }], ...more });

test("the server is up and knows where it keeps things", async () => {
  const health = await call("health");
  assert.equal(health.body.status, "ok");
  if (process.env.EXPECT_STORAGE) assert.equal(health.body.storage, process.env.EXPECT_STORAGE);
});

test("an order is priced by the server, saved, and takes stock", async () => {
  const before = await stock("prod-401");
  const made = await call("orders", "POST", order("prod-401", 2, "", { total: 1, subtotal: 1 }));
  assert.equal(made.status, 201);
  assert.deepEqual([made.body.subtotal, made.body.delivery, made.body.total], [1500, 130, 1630]);
  assert.equal(await stock("prod-401"), before - 2);
  const saved = (await call("orders", "GET", undefined, manager)).body as Order[];
  assert.deepEqual(saved.find((o) => o.code === made.body.code), made.body);
});

test("bad orders are refused with a reason", async () => {
  assert.equal((await call("orders", "POST", "{not json")).status, 400);
  assert.equal((await call("orders", "POST", order("prod-401", 1, "", { phone: "123" }))).body.field, "phone");
  assert.equal((await call("orders", "POST", order("prod-401", 1, "", { name: "'; DROP TABLE orders; --" }))).status, 201);
  assert.equal((await call("orders", "POST", order("nope", 1))).status, 409);
});

test("thirty people cannot buy the last jackets twice", async () => {
  const left = await stock("prod-202");
  const results = await Promise.all(Array.from({ length: 30 }, () => call("orders", "POST", order("prod-202", 1, "M"))));
  assert.equal(results.filter((r) => r.status === 201).length, left);
  assert.ok(results.every((r) => r.status === 201 || r.status === 409));
  assert.equal(await stock("prod-202"), 0);
});

test("only the manager can read orders or change the store", async () => {
  for (const headers of [{}, { authorization: "Bearer guess" }] as Record<string, string>[]) {
    assert.equal((await call("orders", "GET", undefined, headers)).status, 401);
    assert.equal((await call("store", "PUT", {}, headers)).status, 401);
  }
});

test("the manager's changes are saved without undoing orders placed meanwhile", async () => {
  const base = await store();
  const next = structuredClone(base);
  next.cash.outsideFee = 150;
  next.categories.push("Rain gear");
  next.products.push({ ...next.products[6], id: "prod-900", slug: "rain-cape", name: "Rain Cape", category: "Rain gear", stock: 5, turns: false, createdAt: "2027-01-01" });
  next.products.find((p) => p.id === "prod-401")!.stock += 10;
  const placed = await call("orders", "POST", order("prod-401", 3)); // arrives while the manager is still typing
  assert.equal(placed.status, 201);
  assert.equal((await call("store", "PUT", { store: next, base }, manager)).status, 200);
  assert.equal(await stock("prod-401"), base.products.find((p) => p.id === "prod-401")!.stock + 10 - 3);
  const now = await store();
  assert.deepEqual([now.cash.outsideFee, now.categories.at(-1), now.products.at(-1)!.name], [150, "Rain gear", "Rain Cape"]);
  const gone = { ...now, categories: now.categories.slice(0, -1), products: now.products.filter((p) => p.id !== "prod-900" && p.id !== "prod-401"), cash: base.cash };
  assert.equal((await call("store", "PUT", { store: gone, base: now }, manager)).status, 200);
  assert.ok((await call("orders", "GET", undefined, manager)).body.some((o: Order) => o.code === placed.body.code), "old orders survive a removed product");
  const broken = { ...now, cash: { ...now.cash, dhakaFee: -5 } };
  assert.match((await call("store", "PUT", { store: broken, base: now }, manager)).body.message, /0 or more/);
  assert.equal((await call("store", "PUT", { store: { ...base, products: base.products.map((p) => ({ ...p })) }, base: await store() }, manager)).status, 200);
});

// Where the store lives on the server: PostgreSQL when DATABASE_URL is set, otherwise this process's memory.
import pg from "pg";
import { SEED } from "./seed.ts";
import { makeOrder, takeStock } from "./shop.ts";
import type { Order, OrderInput, Product, Store } from "./types.ts";

export interface Backend {
  kind: "postgresql" | "memory";
  load(): Promise<Store>;
  /** `base` is the store the manager started from. Stock is saved as a difference, so orders placed meanwhile are not undone. */
  save(store: Store, base: Store): Promise<Store>;
  order(input: Partial<OrderInput>): Promise<Order>;
  orders(): Promise<Order[]>;
}

const stockOf = (store: Store, id: string) => store.products.find((p) => p.id === id)?.stock;
const moved = (p: Product, base: Store) => p.stock - (stockOf(base, p.id) ?? 0);

export class Memory implements Backend {
  kind = "memory" as const;
  private store = structuredClone(SEED);
  private list: Order[] = [];
  async load() { return structuredClone(this.store); }
  async save(next: Store, base: Store) {
    this.store = { ...next, products: next.products.map((p) => ({ ...p, stock: Math.max(0, (stockOf(this.store, p.id) ?? 0) + moved(p, base)) })) };
    return this.load();
  }
  async order(input: Partial<OrderInput>) {
    const order = makeOrder(this.store, input);
    this.store = takeStock(this.store, order);
    this.list.unshift(order);
    return order;
  }
  async orders() { return [...this.list]; }
}

type Db = Pick<pg.PoolClient, "query">;
const day = (d: Date | string) => (typeof d === "string" ? d : d.toLocaleDateString("sv-SE"));

export class Postgres implements Backend {
  kind = "postgresql" as const;
  private pool: pg.Pool;
  constructor(url: string) { this.pool = new pg.Pool({ connectionString: url, max: 10 }); }
  close() { return this.pool.end(); }

  private async together<T>(work: (db: Db) => Promise<T>): Promise<T> {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      const result = await work(client);
      await client.query("COMMIT");
      return result;
    } catch (error) {
      await client.query("ROLLBACK").catch(() => undefined);
      throw error;
    } finally {
      client.release();
    }
  }

  private async read(db: Db, lock = false): Promise<Store | null> {
    const categories = (await db.query("SELECT name FROM categories ORDER BY position")).rows.map((r) => r.name as string);
    if (!categories.length) return null;
    const products = (await db.query(`SELECT * FROM products WHERE removed_at IS NULL ORDER BY ${lock ? "id FOR UPDATE" : "position"}`)).rows;
    const campaigns = (await db.query("SELECT * FROM campaigns ORDER BY position")).rows;
    const settings = Object.fromEntries((await db.query("SELECT key, value FROM settings")).rows.map((r) => [r.key, r.value]));
    return {
      categories,
      cash: settings.cash ?? SEED.cash,
      resources: settings.resources ?? SEED.resources,
      campaigns: campaigns.map((c) => ({ id: c.id, title: c.title, text: c.text, category: c.category, endsAt: day(c.ends_at) })),
      products: products.map((p) => ({
        id: p.id, slug: p.slug, name: p.name, category: p.category, price: p.price, stock: p.stock, featured: p.featured, description: p.description, details: p.details, sizes: p.sizes, turns: p.turns, createdAt: day(p.created_at),
        ...(p.sale_price !== null && { salePrice: p.sale_price }), ...(p.badge && { badge: p.badge }), ...(p.image && { image: p.image }),
      })),
    };
  }

  private async write(db: Db, next: Store, base: Store) {
    for (const [i, name] of next.categories.entries()) await db.query("INSERT INTO categories (name, position) VALUES ($1, $2) ON CONFLICT (name) DO UPDATE SET position = $2", [name, i]);
    await db.query("UPDATE products SET removed_at = now(), slug = slug || '~' || id || '~' || extract(epoch FROM now()) WHERE removed_at IS NULL AND NOT (id = ANY ($1))", [next.products.map((p) => p.id)]);
    for (const [i, p] of next.products.entries()) {
      await db.query(
        `INSERT INTO products (id, slug, name, category, price, sale_price, stock, badge, featured, description, details, sizes, turns, image, position, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, GREATEST(0, $7::int), $8, $9, $10, $11, $12, $13, $14, $15, $16)
         ON CONFLICT (id) DO UPDATE SET slug = $2, name = $3, category = $4, price = $5, sale_price = $6, stock = GREATEST(0, products.stock + $7::int), badge = $8, featured = $9,
           description = $10, details = $11, sizes = $12, turns = $13, image = $14, position = $15, removed_at = NULL`,
        [p.id, p.slug, p.name, p.category, p.price, p.salePrice ?? null, moved(p, base), p.badge || null, p.featured, p.description, p.details, p.sizes, p.turns, p.image || null, i, p.createdAt]);
    }
    await db.query("DELETE FROM categories WHERE NOT (name = ANY ($1)) AND NOT EXISTS (SELECT 1 FROM products WHERE category = categories.name)", [next.categories]);
    await db.query("DELETE FROM campaigns");
    for (const [i, c] of next.campaigns.entries()) await db.query("INSERT INTO campaigns VALUES ($1, $2, $3, $4, $5, $6)", [c.id, c.title, c.text, c.category, c.endsAt, i]);
    for (const key of ["cash", "resources"] as const) await db.query("INSERT INTO settings VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value = $2", [key, JSON.stringify(next[key])]);
  }

  /** Reads the store, filling an empty database once even if several requests arrive together. */
  private async readOrSeed(db: Db, lock = false): Promise<Store> {
    const found = await this.read(db, lock);
    if (found) return found;
    await db.query("SELECT pg_advisory_xact_lock(2801)");
    if (!(await this.read(db))) await this.write(db, SEED, { ...SEED, products: [] });
    return (await this.read(db, lock))!;
  }

  load() { return this.together((db) => this.readOrSeed(db)); }

  save(next: Store, base: Store) {
    return this.together(async (db) => {
      await this.readOrSeed(db, true);
      await this.write(db, next, base);
      return (await this.read(db))!;
    });
  }

  order(input: Partial<OrderInput>) {
    return this.together(async (db) => {
      const order = makeOrder(await this.readOrSeed(db, true), input); // the products stay locked until COMMIT
      await db.query("INSERT INTO orders VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)", [order.code, order.at, order.name, order.phone, order.address, order.zone, order.payment, order.subtotal, order.delivery, order.total]);
      for (const [i, l] of order.lines.entries()) {
        await db.query("UPDATE products SET stock = stock - $1 WHERE id = $2", [l.quantity, l.id]);
        await db.query("INSERT INTO order_lines VALUES ($1, $2, $3, $4, $5, $6, $7, $8)", [order.code, i, l.id, l.name, l.price, l.quantity, l.size, l.finish ? JSON.stringify(l.finish) : null]);
      }
      return order;
    });
  }

  async orders() {
    const { rows } = await this.pool.query(`SELECT o.*, json_agg(json_build_object('id', l.product_id, 'name', l.name, 'price', l.price, 'quantity', l.quantity, 'size', l.size, 'finish', l.finish) ORDER BY l.position) AS lines
      FROM orders o JOIN order_lines l ON l.order_code = o.code GROUP BY o.code ORDER BY o.at DESC LIMIT 200`);
    return rows.map((r) => ({ ...r, at: r.at.toISOString(), lines: r.lines.map(({ finish, ...l }: Order["lines"][number]) => (finish ? { ...l, finish } : l)) })) as Order[];
  }
}

const keep = globalThis as typeof globalThis & { didixczar?: Backend };
export const backend = (): Backend => (keep.didixczar ??= process.env.DATABASE_URL ? new Postgres(process.env.DATABASE_URL) : new Memory());

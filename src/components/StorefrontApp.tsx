"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Check,
  Heart,
  Menu,
  MessageCircle,
  Package,
  Search,
  Settings2,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { TacticalScene } from "./TacticalScene";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Input } from "./ui/input";
import { INITIAL_STORE_STATE } from "@/lib/store-defaults";
import type { CartLine, Product, StoreState } from "@/lib/types";
import { formatMoney } from "@/lib/utils";

const STORE_KEY = "didixczar_next_store_v2";
const CART_KEY = "didixczar_next_cart_v2";
const WISH_KEY = "didixczar_next_wish_v2";
const PER_PAGE = 4;

export function StorefrontApp() {
  const [state, setState] = useState<StoreState>(INITIAL_STORE_STATE);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [category, setCategory] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("popularity");
  const [search, setSearch] = useState<string>("");
  const [page, setPage] = useState<number>(1);
  const [cartOpen, setCartOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminTab, setAdminTab] = useState<"products" | "categories" | "cash" | "resources">("products");
  const [deliveryZone, setDeliveryZone] = useState<"dhaka" | "outside">("dhaka");
  const [paymentMethod, setPaymentMethod] = useState<string>("Cash on Delivery");
  const [toast, setToast] = useState<string | null>(null);
  const [orderMessage, setOrderMessage] = useState<string | null>(null);
  const [newCategory, setNewCategory] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);

  // Hydrate persisted CMS/cart/wishlist on client
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORE_KEY);
      if (saved) setState(JSON.parse(saved));
      const savedCart = localStorage.getItem(CART_KEY);
      if (savedCart) setCart(JSON.parse(savedCart));
      const savedWish = localStorage.getItem(WISH_KEY);
      if (savedWish) setWishlist(JSON.parse(savedWish));
    } catch {
      // ignore corrupted storage
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch {}
  }, [state]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {}
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(WISH_KEY, JSON.stringify(wishlist));
    } catch {}
  }, [wishlist]);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const featuredProducts = useMemo(
    () => state.products.filter((p) => p.featured),
    [state.products]
  );

  const filteredProducts = useMemo(() => {
    let list = [...state.products];
    if (category !== "all") {
      list = list.filter((p) => p.category === category);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }
    const effective = (p: Product) => p.discountPrice ?? p.price;
    if (sortBy === "price-low-high") list.sort((a, b) => effective(a) - effective(b));
    if (sortBy === "price-high-low") list.sort((a, b) => effective(b) - effective(a));
    if (sortBy === "newest") list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    if (sortBy === "popularity") list.sort((a, b) => b.popularity - a.popularity);
    return list;
  }, [state.products, category, search, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PER_PAGE));
  const paginatedProducts = filteredProducts.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const cartCount = cart.reduce((sum, l) => sum + l.quantity, 0);
  const subtotal = cart.reduce((sum, l) => {
    const p = state.products.find((x) => x.id === l.productId);
    return sum + (p ? (p.discountPrice ?? p.price) * l.quantity : 0);
  }, 0);
  const baseShipping = deliveryZone === "dhaka" ? state.cash.dhakaFee : state.cash.outsideFee;
  const shippingFee =
    subtotal === 0 || (state.cash.freeShipThreshold > 0 && subtotal >= state.cash.freeShipThreshold)
      ? 0
      : baseShipping;
  const grandTotal = subtotal + shippingFee;

  const addToCart = (productId: string) => {
    const p = state.products.find((x) => x.id === productId);
    if (!p) return;
    setCart((prev) => {
      const idx = prev.findIndex((l) => l.productId === productId);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
        return next;
      }
      return [...prev, { productId, quantity: 1 }];
    });
    notify(`ADDED // ${p.name.toUpperCase()}`);
  };

  const toggleWish = (productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const handleCheckout = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!cart.length) return;
    const fd = new FormData(e.currentTarget);
    const payload = {
      customerName: String(fd.get("customerName") || ""),
      phone: String(fd.get("phone") || ""),
      address: String(fd.get("address") || ""),
      deliveryZone,
      paymentMethod,
      totalAmount: grandTotal,
      items: cart,
    };
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        if (res.status === 404 && process.env.NEXT_PUBLIC_BASE_PATH) {
          const demoCode = `DX-${Math.floor(100000 + Math.random() * 900000)}`;
          setOrderMessage(`ORDER ${demoCode} CONFIRMED [DEMO] (${paymentMethod}) — ${formatMoney(grandTotal, state.cash.currency)}`);
          setCart([]);
          e.currentTarget.reset();
          return;
        }
        const errData = await res.json().catch(() => ({}));
        notify(errData.error || "Order failed");
        return;
      }
      const data = await res.json();
      setOrderMessage(`ORDER ${data.orderCode} CONFIRMED (${paymentMethod}) — ${formatMoney(grandTotal, state.cash.currency)}`);
      setCart([]);
      e.currentTarget.reset();
    } catch {
      const demoCode = `DX-${Math.floor(100000 + Math.random() * 900000)}`;
      setOrderMessage(`ORDER ${demoCode} CONFIRMED [DEMO] (${paymentMethod}) — ${formatMoney(grandTotal, state.cash.currency)}`);
      setCart([]);
      e.currentTarget.reset();
    }
  };

  const handleAddProduct = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("name") || "").trim();
    if (!name) return;
    const prod: Product = {
      id: `prod-${Date.now()}`,
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      name,
      category: String(fd.get("category") || state.categories[0] || "Lifestyle"),
      price: Number(fd.get("price") || 0),
      discountPrice: fd.get("discountPrice") ? Number(fd.get("discountPrice")) : undefined,
      stock: Number(fd.get("stock") || 10),
      badge: String(fd.get("badge") || "").trim() || undefined,
      featured: fd.get("featured") === "on",
      description: String(fd.get("description") || ""),
      image: String(fd.get("image") || "") || INITIAL_STORE_STATE.products[0].image,
      popularity: 85,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setState((s) => ({ ...s, products: [prod, ...s.products] }));
    e.currentTarget.reset();
    notify(`SAVED // ${name.toUpperCase()}`);
  };

  return (
    <div className="relative min-h-screen overflow-x-clip">
      {/* Announcement Ticker */}
      <div className="overflow-hidden border-b border-line bg-volt py-1.5 text-obsidian">
        <div className="animate-marquee font-mono text-[11px] font-bold uppercase tracking-widest">
          <span className="px-8">{state.resources.announcement}</span>
          <span className="px-8">{state.resources.announcement}</span>
        </div>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-line bg-obsidian/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5">
          <Link href="/" className="flex items-center gap-3">
            <img
              src={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/images/store-logo.jpg`}
              alt={state.resources.storeName}
              className="h-9 w-9 border border-volt/50 object-cover"
            />
            <div className="leading-none">
              <div className="font-mono text-base font-black tracking-tight text-bone">
                {state.resources.storeName}
              </div>
              <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-volt">
                FIELD // COMMERCE
              </div>
            </div>
          </Link>

          <nav className="hidden items-center gap-6 font-mono text-xs uppercase tracking-wider text-steel md:flex">
            <a href="#campaigns" className="hover:text-volt">Campaigns</a>
            <a href="#featured" className="hover:text-volt">Featured</a>
            <a href="#catalog" className="hover:text-volt">Catalog</a>
            <a href="#showcase" className="hover:text-volt">Showcase</a>
            <Link href="/campaigns" className="hover:text-volt">Drops</Link>
          </nav>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setAdminOpen(true)} className="hidden sm:inline-flex">
              <Settings2 className="h-3.5 w-3.5" /> CMS
            </Button>
            <Button variant="outline" size="sm" onClick={() => setCartOpen(true)}>
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>{cartCount}</span>
            </Button>
            <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setMobileMenu((m) => !m)}>
              <Menu className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {mobileMenu && (
          <div className="flex flex-col gap-3 border-t border-line bg-graphite px-5 py-4 font-mono text-xs uppercase md:hidden">
            <a href="#campaigns" onClick={() => setMobileMenu(false)}>Campaigns</a>
            <a href="#featured" onClick={() => setMobileMenu(false)}>Featured</a>
            <a href="#catalog" onClick={() => setMobileMenu(false)}>Catalog</a>
            <a href="#showcase" onClick={() => setMobileMenu(false)}>Showcase</a>
            <button className="text-left text-volt" onClick={() => { setMobileMenu(false); setAdminOpen(true); }}>
              Open Store CMS
            </button>
          </div>
        )}
      </header>

      {/* Hero Section with Interactive Three.js 3D Scene */}
      <section className="relative border-b border-line">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 lg:grid-cols-12 lg:py-24">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65 }}
            className="lg:col-span-7"
          >
            <Badge variant="volt" className="mb-5">{state.resources.heroBadge}</Badge>
            <h1 className="mb-6 text-5xl font-black uppercase leading-[0.95] tracking-tighter text-bone sm:text-6xl lg:text-7xl">
              {state.resources.heroTitle}
            </h1>
            <p className="mb-8 max-w-xl text-base leading-relaxed text-steel">
              {state.resources.heroSubtitle}
            </p>
            <div className="flex flex-wrap gap-3">
              <a href="#catalog">
                <Button size="lg">
                  Explore Catalog <ArrowRight className="h-4 w-4" />
                </Button>
              </a>
              <Button variant="outline" size="lg" onClick={() => setAdminOpen(true)}>
                <Settings2 className="h-4 w-4" /> Edit Cash &amp; Products
              </Button>
            </div>

            <div className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-line pt-6 font-mono">
              <div>
                <div className="text-lg font-black text-volt">
                  {formatMoney(state.cash.dhakaFee, state.cash.currency)}
                </div>
                <div className="text-[10px] uppercase tracking-wider text-steel">Inside Dhaka</div>
              </div>
              <div>
                <div className="text-lg font-black text-bone">
                  {formatMoney(state.cash.outsideFee, state.cash.currency)}
                </div>
                <div className="text-[10px] uppercase tracking-wider text-steel">Nationwide</div>
              </div>
              <div>
                <div className="text-lg font-black text-bone">COD</div>
                <div className="text-[10px] uppercase tracking-wider text-steel">Pay on Arrival</div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            className="relative border border-line bg-graphite/70 p-4 lg:col-span-5"
          >
            <div className="flex items-center justify-between border-b border-line pb-2 font-mono text-[10px] uppercase tracking-widest text-steel">
              <span>THREE.JS // LIVE CORE</span>
              <span className="text-volt">● ONLINE</span>
            </div>
            <TacticalScene />
            <div className="flex items-center justify-between border-t border-line pt-2 font-mono text-[10px] uppercase tracking-widest text-steel">
              <span>NEXT.JS 14 + TS</span>
              <span>POSTGRESQL READY</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Campaigns Section */}
      <section id="campaigns" className="mx-auto max-w-7xl px-5 py-16">
        <div className="mb-8 flex items-end justify-between border-b border-line pb-4">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-widest text-volt">01 // Active Drops</div>
            <h2 className="text-3xl font-black uppercase tracking-tight">Campaigns</h2>
          </div>
          <Link href="/campaigns" className="font-mono text-xs uppercase tracking-wider text-volt hover:underline">
            View all →
          </Link>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {state.campaigns.map((c) => (
            <Card key={c.id} className="group p-6">
              <div className="mb-4 flex items-center justify-between">
                <Badge variant="volt">{c.discountTag}</Badge>
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: c.accent }} />
              </div>
              <h3 className="mb-2 text-xl font-black uppercase group-hover:text-volt">{c.title}</h3>
              <p className="text-sm text-steel">{c.subtitle}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section id="featured" className="border-y border-line bg-graphite/40 py-16">
        <div className="mx-auto max-w-7xl px-5">
          <div className="mb-8 border-b border-line pb-4">
            <div className="font-mono text-[11px] uppercase tracking-widest text-volt">02 // Highlighted Units</div>
            <h2 className="text-3xl font-black uppercase tracking-tight">Featured Products</h2>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                currency={state.cash.currency}
                wished={wishlist.includes(p.id)}
                onAdd={() => addToCart(p.id)}
                onWish={() => toggleWish(p.id)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Filter + Paginated Catalog */}
      <section id="catalog" className="mx-auto max-w-7xl px-5 py-16">
        <div className="mb-8 flex flex-col justify-between gap-4 border-b border-line pb-5 lg:flex-row lg:items-end">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-widest text-volt">03 // Full Inventory</div>
            <h2 className="text-3xl font-black uppercase tracking-tight">Product Catalog</h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-56">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-steel" />
              <Input
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                placeholder="Search gear..."
                className="pl-9"
              />
            </div>

            <select
              value={category}
              onChange={(e) => { setCategory(e.target.value); setPage(1); }}
              className="h-10 border border-line bg-obsidian px-3 font-mono text-xs uppercase text-bone focus:border-volt focus:outline-none"
            >
              <option value="all">All Categories</option>
              {state.categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="h-10 border border-line bg-obsidian px-3 font-mono text-xs uppercase text-bone focus:border-volt focus:outline-none"
            >
              <option value="popularity">Popularity</option>
              <option value="price-low-high">Price: Low → High</option>
              <option value="price-high-low">Price: High → Low</option>
              <option value="newest">Newest</option>
            </select>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {paginatedProducts.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              currency={state.cash.currency}
              wished={wishlist.includes(p.id)}
              onAdd={() => addToCart(p.id)}
              onWish={() => toggleWish(p.id)}
            />
          ))}
        </div>

        <div className="mt-8 flex items-center justify-between font-mono text-xs uppercase">
          <span className="text-steel">{filteredProducts.length} Products</span>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
              ← Prev
            </Button>
            <span className="px-2 text-bone">
              {page} / {totalPages}
            </span>
            <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>
              Next →
            </Button>
          </div>
        </div>
      </section>

      {/* Social Proof Stats */}
      <section className="border-y border-line bg-volt text-obsidian">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-5 py-12 text-center md:grid-cols-4">
          {[
            ["500+", "Happy Customers"],
            ["4.8★", "Average Rating"],
            ["100%", "Genuine Products"],
            ["5%", "Return Rate"],
          ].map(([num, lbl]) => (
            <div key={lbl}>
              <div className="text-4xl font-black tracking-tighter">{num}</div>
              <div className="mt-1 font-mono text-xs font-bold uppercase tracking-widest">{lbl}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Why Choose DiDixCZAR */}
      <section className="mx-auto max-w-7xl px-5 py-16">
        <div className="mb-8 border-b border-line pb-4">
          <div className="font-mono text-[11px] uppercase tracking-widest text-volt">04 // Operational Standard</div>
          <h2 className="text-3xl font-black uppercase tracking-tight">Why Choose {state.resources.storeName}</h2>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            [Sparkles, "Premium Quality", "Carefully selected, high-grade everyday products."],
            [Truck, "Fast Delivery", "1–2 days inside Dhaka, up to 4 days nationwide."],
            [Package, "Cash on Delivery", "Zero upfront payment — inspect and pay at doorstep."],
            [MessageCircle, "WhatsApp Support", state.resources.whatsappText],
          ].map(([Icon, title, desc]) => {
            const Ic = Icon as React.ElementType;
            return (
              <Card key={String(title)} className="p-6">
                <Ic className="mb-4 h-6 w-6 text-volt" />
                <h3 className="mb-1 text-base font-black uppercase">{String(title)}</h3>
                <p className="text-sm text-steel">{String(desc)}</p>
              </Card>
            );
          })}
        </div>
      </section>

      {/* See It In Real Life (Showcase) */}
      <section id="showcase" className="border-t border-line bg-graphite/40 py-16">
        <div className="mx-auto max-w-7xl px-5">
          <div className="mb-8 border-b border-line pb-4">
            <div className="font-mono text-[11px] uppercase tracking-widest text-volt">05 // Field Lookbook</div>
            <h2 className="text-3xl font-black uppercase tracking-tight">See It in Real Life</h2>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {state.showcase.map((s) => (
              <Card key={s.id} className="overflow-hidden">
                <img src={s.image} alt={s.title} className="aspect-[4/3] w-full object-cover" />
                <div className="p-4">
                  <div className="mb-1 font-mono text-[10px] uppercase tracking-widest text-volt">{s.tag}</div>
                  <div className="font-bold uppercase">{s.title}</div>
                  <div className="text-xs text-steel">{s.subtitle}</div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-line bg-obsidian py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-5 md:flex-row md:items-center">
          <div>
            <div className="font-mono text-lg font-black">{state.resources.storeName}</div>
            <p className="text-xs text-steel">{state.resources.tagline}</p>
          </div>
          <div className="flex items-center gap-4 font-mono text-xs text-steel">
            <span className="flex items-center gap-1"><ShieldCheck className="h-4 w-4 text-volt" /> COD Verified</span>
            <span>© {new Date().getFullYear()} {state.resources.storeName}</span>
          </div>
        </div>
      </footer>

      {/* Cart Slide-Over Drawer */}
      <AnimatePresence>
        {cartOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/70" onClick={() => setCartOpen(false)}
            />
            <motion.aside
              initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
              className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col border-l border-line bg-obsidian"
            >
              <div className="flex items-center justify-between border-b border-line px-5 py-4">
                <h3 className="font-mono text-sm font-black uppercase tracking-wider">Cart &amp; COD Checkout</h3>
                <Button variant="ghost" size="icon" onClick={() => setCartOpen(false)}><X className="h-4 w-4" /></Button>
              </div>
              <div className="flex-1 space-y-3 overflow-y-auto p-5">
                {cart.length === 0 ? (
                  <p className="font-mono text-xs text-steel">No items in cart yet.</p>
                ) : (
                  cart.map((line) => {
                    const p = state.products.find((x) => x.id === line.productId);
                    if (!p) return null;
                    return (
                      <div key={line.productId} className="flex items-center justify-between border border-line bg-graphite p-3">
                        <div>
                          <div className="text-sm font-bold">{p.name}</div>
                          <div className="font-mono text-xs text-volt">
                            {formatMoney(p.discountPrice ?? p.price, state.cash.currency)} × {line.quantity}
                          </div>
                        </div>
                        <Button
                          variant="ghost" size="icon"
                          onClick={() => setCart((c) => c.filter((x) => x.productId !== line.productId))}
                        >
                          <Trash2 className="h-4 w-4 text-red-400" />
                        </Button>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="space-y-3 border-t border-line bg-graphite p-5">
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={deliveryZone}
                    onChange={(e) => setDeliveryZone(e.target.value as "dhaka" | "outside")}
                    className="h-9 border border-line bg-obsidian px-2 font-mono text-[11px] uppercase text-bone"
                  >
                    <option value="dhaka">Dhaka ({formatMoney(state.cash.dhakaFee, state.cash.currency)})</option>
                    <option value="outside">Outside ({formatMoney(state.cash.outsideFee, state.cash.currency)})</option>
                  </select>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="h-9 border border-line bg-obsidian px-2 font-mono text-[11px] uppercase text-bone"
                  >
                    {state.cash.paymentMethods.map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1 font-mono text-xs">
                  <div className="flex justify-between text-steel"><span>Subtotal</span><span>{formatMoney(subtotal, state.cash.currency)}</span></div>
                  <div className="flex justify-between text-steel"><span>Shipping</span><span>{shippingFee === 0 ? "FREE" : formatMoney(shippingFee, state.cash.currency)}</span></div>
                  <div className="flex justify-between border-t border-line pt-2 text-sm font-black text-volt">
                    <span>TOTAL</span><span>{formatMoney(grandTotal, state.cash.currency)}</span>
                  </div>
                </div>

                <form onSubmit={handleCheckout} className="space-y-2">
                  <Input name="customerName" placeholder="Full Name" required />
                  <Input name="phone" placeholder="Phone (01XXXXXXXXX)" required />
                  <Input name="address" placeholder="Delivery Address" required />
                  <Button type="submit" className="w-full">Confirm Order</Button>
                </form>

                {orderMessage && (
                  <div className="flex items-center gap-2 border border-volt/50 bg-volt/10 p-2 font-mono text-[11px] text-volt">
                    <Check className="h-4 w-4 shrink-0" /> {orderMessage}
                  </div>
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Live Store Manager CMS Drawer */}
      <AnimatePresence>
        {adminOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/70" onClick={() => setAdminOpen(false)}
            />
            <motion.aside
              initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
              className="fixed right-0 top-0 z-50 flex h-full w-full max-w-xl flex-col border-l border-line bg-obsidian"
            >
              <div className="flex items-center justify-between border-b border-line px-5 py-4">
                <h3 className="font-mono text-sm font-black uppercase tracking-wider text-volt">
                  Store Manager // Live CMS
                </h3>
                <Button variant="ghost" size="icon" onClick={() => setAdminOpen(false)}><X className="h-4 w-4" /></Button>
              </div>
              <div className="flex gap-2 border-b border-line bg-graphite px-5 py-2 font-mono text-[11px] uppercase">
                {(["products", "categories", "cash", "resources"] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setAdminTab(t)}
                    className={`px-3 py-1.5 font-bold ${adminTab === t ? "bg-volt text-obsidian" : "text-steel hover:text-bone"}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <div className="flex-1 overflow-y-auto p-5">
                {adminTab === "products" && (
                  <div className="space-y-6">
                    <form onSubmit={handleAddProduct} className="space-y-3 border border-line bg-graphite p-4">
                      <div className="grid grid-cols-2 gap-2">
                        <Input name="name" placeholder="Product Name" required />
                        <select name="category" className="h-10 border border-line bg-obsidian px-2 text-xs text-bone">
                          {state.categories.map((c) => <option key={c} value={c}>{c}</option>)}
                        </select>
                        <Input name="price" type="number" placeholder="Price" required />
                        <Input name="discountPrice" type="number" placeholder="Sale Price (optional)" />
                        <Input name="stock" type="number" defaultValue={15} placeholder="Stock" required />
                        <Input name="badge" placeholder="Badge (HOT, NEW)" />
                      </div>
                      <Input name="image" placeholder="Image URL (optional)" />
                      <Input name="description" placeholder="Short description" />
                      <label className="flex items-center gap-2 font-mono text-xs text-steel">
                        <input type="checkbox" name="featured" /> Feature in slider
                      </label>
                      <Button type="submit" className="w-full">Add Product</Button>
                    </form>

                    <div className="space-y-2">
                      {state.products.map((p) => (
                        <div key={p.id} className="flex items-center justify-between border border-line bg-graphite px-3 py-2">
                          <div>
                            <div className="text-sm font-bold">{p.name}</div>
                            <div className="font-mono text-[11px] text-steel">
                              {p.category} • {formatMoney(p.discountPrice ?? p.price, state.cash.currency)}
                            </div>
                          </div>
                          <Button
                            variant="destructive" size="sm"
                            onClick={() => setState((s) => ({ ...s, products: s.products.filter((x) => x.id !== p.id) }))}
                          >
                            Delete
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {adminTab === "categories" && (
                  <div className="space-y-4">
                    <div className="flex gap-2">
                      <Input
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value)}
                        placeholder="New product type (e.g. Tactical Bags)"
                      />
                      <Button
                        onClick={() => {
                          const v = newCategory.trim();
                          if (v && !state.categories.includes(v)) {
                            setState((s) => ({ ...s, categories: [...s.categories, v] }));
                            setNewCategory("");
                            notify(`ADDED TYPE // ${v.toUpperCase()}`);
                          }
                        }}
                      >
                        Add
                      </Button>
                    </div>
                    {state.categories.map((c) => (
                      <div key={c} className="flex items-center justify-between border border-line bg-graphite px-3 py-2">
                        <span className="font-mono text-xs font-bold uppercase">{c}</span>
                        <Button
                          variant="destructive" size="sm"
                          onClick={() => setState((s) => ({ ...s, categories: s.categories.filter((x) => x !== c) }))}
                        >
                          Remove
                        </Button>
                      </div>
                    ))}
                  </div>
                )}

                {adminTab === "cash" && (
                  <div className="space-y-3 border border-line bg-graphite p-4">
                    <label className="block font-mono text-[11px] uppercase text-steel">Currency Symbol</label>
                    <Input
                      value={state.cash.currency}
                      onChange={(e) => setState((s) => ({ ...s, cash: { ...s.cash, currency: e.target.value } }))}
                    />
                    <label className="block font-mono text-[11px] uppercase text-steel">Inside Dhaka Fee</label>
                    <Input
                      type="number"
                      value={state.cash.dhakaFee}
                      onChange={(e) => setState((s) => ({ ...s, cash: { ...s.cash, dhakaFee: Number(e.target.value) } }))}
                    />
                    <label className="block font-mono text-[11px] uppercase text-steel">Outside Dhaka Fee</label>
                    <Input
                      type="number"
                      value={state.cash.outsideFee}
                      onChange={(e) => setState((s) => ({ ...s, cash: { ...s.cash, outsideFee: Number(e.target.value) } }))}
                    />
                    <label className="block font-mono text-[11px] uppercase text-steel">Free Shipping Above</label>
                    <Input
                      type="number"
                      value={state.cash.freeShipThreshold}
                      onChange={(e) => setState((s) => ({ ...s, cash: { ...s.cash, freeShipThreshold: Number(e.target.value) } }))}
                    />
                    <label className="block font-mono text-[11px] uppercase text-steel">Payment Methods (comma separated)</label>
                    <Input
                      value={state.cash.paymentMethods.join(", ")}
                      onChange={(e) =>
                        setState((s) => ({
                          ...s,
                          cash: {
                            ...s.cash,
                            paymentMethods: e.target.value.split(",").map((x) => x.trim()).filter(Boolean),
                          },
                        }))
                      }
                    />
                  </div>
                )}

                {adminTab === "resources" && (
                  <div className="space-y-3 border border-line bg-graphite p-4">
                    <label className="block font-mono text-[11px] uppercase text-steel">Store Name</label>
                    <Input
                      value={state.resources.storeName}
                      onChange={(e) => setState((s) => ({ ...s, resources: { ...s.resources, storeName: e.target.value } }))}
                    />
                    <label className="block font-mono text-[11px] uppercase text-steel">Announcement Ticker</label>
                    <Input
                      value={state.resources.announcement}
                      onChange={(e) => setState((s) => ({ ...s, resources: { ...s.resources, announcement: e.target.value } }))}
                    />
                    <label className="block font-mono text-[11px] uppercase text-steel">Hero Title</label>
                    <Input
                      value={state.resources.heroTitle}
                      onChange={(e) => setState((s) => ({ ...s, resources: { ...s.resources, heroTitle: e.target.value } }))}
                    />
                    <label className="block font-mono text-[11px] uppercase text-steel">Hero Subtitle</label>
                    <Input
                      value={state.resources.heroSubtitle}
                      onChange={(e) => setState((s) => ({ ...s, resources: { ...s.resources, heroSubtitle: e.target.value } }))}
                    />
                    <Button
                      variant="outline" className="w-full"
                      onClick={() => { setState(INITIAL_STORE_STATE); notify("RESET TO DEFAULTS"); }}
                    >
                      Reset Store Defaults
                    </Button>
                  </div>
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 18 }}
            className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 border border-volt bg-obsidian px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-volt"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ProductCard({
  product,
  currency,
  wished,
  onAdd,
  onWish,
}: {
  product: Product;
  currency: string;
  wished: boolean;
  onAdd: () => void;
  onWish: () => void;
}) {
  return (
    <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.18 }}>
      <Card className="flex h-full flex-col overflow-hidden">
        <div className="relative aspect-[4/3] overflow-hidden border-b border-line bg-obsidian">
          <img src={product.image} alt={product.name} className="h-full w-full object-cover" />
          {product.badge && (
            <Badge variant="volt" className="absolute left-3 top-3">{product.badge}</Badge>
          )}
          <button
            onClick={onWish}
            aria-label="Toggle wishlist"
            className="absolute right-3 top-3 border border-line bg-obsidian/80 p-1.5 text-bone hover:border-volt hover:text-volt"
          >
            <Heart className={`h-3.5 w-3.5 ${wished ? "fill-volt text-volt" : ""}`} />
          </button>
        </div>
        <div className="flex flex-1 flex-col gap-2 p-4">
          <div className="font-mono text-[10px] uppercase tracking-widest text-steel">{product.category}</div>
          <h3 className="text-base font-black uppercase tracking-tight text-bone">{product.name}</h3>
          <p className="flex-1 text-xs text-steel">{product.description}</p>
          <div className="mt-2 flex items-baseline gap-2 font-mono">
            <span className="text-lg font-black text-volt">
              {formatMoney(product.discountPrice ?? product.price, currency)}
            </span>
            {product.discountPrice && product.discountPrice < product.price && (
              <span className="text-xs text-steel line-through">
                {formatMoney(product.price, currency)}
              </span>
            )}
          </div>
          <Button onClick={onAdd} disabled={product.stock <= 0} className="mt-1 w-full">
            {product.stock > 0 ? "+ Add to Cart" : "Out of Stock"}
          </Button>
        </div>
      </Card>
    </motion.div>
  );
}

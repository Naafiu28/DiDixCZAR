"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { totals } from "@/lib/shop";
import { useShop } from "@/lib/store-context";
import { cn } from "@/lib/utils";
import { BagIcon, MenuIcon, SearchIcon } from "./icons";
import { Sheet } from "./ui/sheet";

const PAGES = [["/shop", "Shop"], ["/orders", "Your orders"], ["/manage", "Manager"]] as const;

export function Header() {
  const { store, cart, setBagOpen } = useShop();
  const [menu, setMenu] = useState(false);
  const path = usePathname();
  const router = useRouter();
  const count = totals(store, cart, "dhaka").count;
  const find = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    router.push(`/shop?q=${encodeURIComponent(String(new FormData(event.currentTarget).get("q") ?? "").trim())}`);
    setMenu(false);
  };
  const searchBox = (wide: boolean) => (
    <form role="search" onSubmit={find} className={cn("relative", wide ? "w-full" : "hidden lg:block")}>
      <label className="sr-only" htmlFor={wide ? "find-wide" : "find"}>Search the store</label>
      <input id={wide ? "find-wide" : "find"} name="q" type="search" placeholder="Search" className={cn("h-11 rounded-[5px] pr-3 pl-11", wide ? "w-full border-2 border-ink/25 bg-white" : "w-52 bg-white/12 text-chalk placeholder:text-chalk/75")} />
      <SearchIcon className="pointer-events-none absolute top-3 left-3 size-5" />
    </form>
  );
  return (
    <header className="sticky top-0 z-30 bg-deep text-chalk">
      <a href="#main" className="absolute -top-20 left-4 z-50 bg-blaze px-4 py-2 font-semibold text-ink focus:top-3">Skip to content</a>
      <div className="wrap flex h-[72px] items-center gap-6">
        <button type="button" className="-ml-3 grid size-12 place-items-center md:hidden" aria-label="Menu" onClick={() => setMenu(true)}><MenuIcon /></button>
        <Link href="/" className="text-[1.55rem] leading-none font-extrabold tracking-[-.03em] [font-stretch:125%]" aria-label={`${store.resources.storeName}, home`}>{store.resources.storeName}</Link>
        <nav aria-label="Main" className="ml-4 hidden flex-1 gap-1 md:flex">
          {PAGES.map(([href, name]) => <Link key={href} href={href} aria-current={path?.startsWith(href) ? "page" : undefined} className="rounded-[5px] px-3.5 py-2 font-medium hover:bg-white/10 aria-[current]:bg-chalk aria-[current]:text-ink">{name}</Link>)}
        </nav>
        <div className="ml-auto flex items-center gap-3">
          {searchBox(false)}
          <button type="button" onClick={() => setBagOpen(true)} aria-label={`Open your bag, ${count} ${count === 1 ? "item" : "items"}`} className="flex h-11 items-center gap-2 rounded-[5px] bg-blaze px-4 font-semibold text-ink hover:bg-[#ff7a49]">
            <BagIcon className="size-5" /><span className="hidden sm:inline">Bag</span><span className="min-w-[1ch] tabular-nums" data-count>{count}</span>
          </button>
        </div>
      </div>
      <Sheet open={menu} onOpenChange={setMenu} side="left" title="Menu" note={store.resources.announcement}>
        <div className="grid gap-5 overflow-y-auto p-6">
          {searchBox(true)}
          <nav aria-label="Menu" className="grid text-xl font-semibold">
            {PAGES.map(([href, name]) => <Link key={href} href={href} onClick={() => setMenu(false)} className="border-b border-ink/15 py-3">{name}</Link>)}
            {store.categories.map((c) => <Link key={c} href={`/shop?type=${encodeURIComponent(c)}`} onClick={() => setMenu(false)} className="border-b border-ink/15 py-3 font-normal">{c}</Link>)}
          </nav>
        </div>
      </Sheet>
    </header>
  );
}

"use client";

import type { ReactNode } from "react";
import { ShopProvider } from "@/lib/store-context";
import { Bag } from "./bag";
import { Footer } from "./footer";
import { Header } from "./header";

export function Shell({ children }: { children: ReactNode }) {
  return <ShopProvider><Header /><main id="main" tabIndex={-1} className="outline-none">{children}</main><Footer /><Bag /></ShopProvider>;
}

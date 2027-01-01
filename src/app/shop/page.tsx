import type { Metadata } from "next";
import { Suspense } from "react";
import { ShopView } from "@/components/shop-view";

export const metadata: Metadata = { title: "Shop" };

export default function Page() {
  return <Suspense><ShopView /></Suspense>;
}

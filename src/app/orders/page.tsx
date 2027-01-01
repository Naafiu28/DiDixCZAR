import type { Metadata } from "next";
import { Suspense } from "react";
import { OrdersView } from "@/components/orders-view";

export const metadata: Metadata = { title: "Your orders", robots: { index: false } };

export default function Page() {
  return <Suspense><OrdersView /></Suspense>;
}

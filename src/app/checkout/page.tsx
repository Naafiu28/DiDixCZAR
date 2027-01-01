import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutView } from "@/components/checkout-view";

export const metadata: Metadata = { title: "Check out", robots: { index: false } };

export default function Page() {
  return <Suspense><CheckoutView /></Suspense>;
}

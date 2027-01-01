import type { Metadata } from "next";
import { Suspense } from "react";
import { ItemView } from "@/components/item-view";

export const metadata: Metadata = { title: "Product" };

export default function Page() {
  return <Suspense><ItemView /></Suspense>;
}

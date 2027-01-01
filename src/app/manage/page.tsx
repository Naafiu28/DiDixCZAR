import type { Metadata } from "next";
import { Suspense } from "react";
import { ManageView } from "@/components/manage-view";

export const metadata: Metadata = { title: "Manager", robots: { index: false } };

export default function Page() {
  return <Suspense><ManageView /></Suspense>;
}

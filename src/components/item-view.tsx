"use client";

import { useSearchParams } from "next/navigation";
import { ProductView } from "./product-view";

/** Products added in the manager have no page of their own in the static demo, so they share this address: /item?p=slug */
export function ItemView() {
  return <ProductView slug={useSearchParams().get("p") ?? ""} />;
}

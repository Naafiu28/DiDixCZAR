import Link from "next/link";
import { button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="rig"><div className="wrap grid min-h-[70vh] content-center justify-items-start py-20 text-chalk">
      <h1 className="text-[clamp(2.6rem,7vw,6rem)] font-extrabold tracking-[-.04em] [font-stretch:125%]">Wrong turn</h1>
      <p className="mt-4 mb-8 text-xl">There is no page at this address.</p>
      <Link href="/shop" className={button()}>Go to the shop</Link>
    </div></div>
  );
}

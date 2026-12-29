import Link from "next/link";
import { INITIAL_STORE_STATE } from "@/lib/store-defaults";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export default function CampaignsPage() {
  return (
    <main className="mx-auto max-w-6xl px-6 py-16">
      <div className="mb-10 flex items-center justify-between border-b border-line pb-6">
        <div>
          <Badge variant="volt" className="mb-3">LIVE DROPS // CAMPAIGNS</Badge>
          <h1 className="text-4xl font-black uppercase tracking-tight">All Campaigns</h1>
        </div>
        <Link
          href="/"
          className="border border-line bg-graphite px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider hover:border-volt hover:text-volt"
        >
          ← Back to Store
        </Link>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {INITIAL_STORE_STATE.campaigns.map((cmp) => (
          <Card key={cmp.id} className="p-6">
            <div className="mb-4 flex items-center justify-between">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: cmp.accent }}
              />
              <Badge variant="outline">{cmp.discountTag}</Badge>
            </div>
            <h2 className="mb-2 text-xl font-black uppercase">{cmp.title}</h2>
            <p className="mb-6 text-sm text-steel">{cmp.subtitle}</p>
            <div className="font-mono text-[11px] uppercase tracking-wider text-steel">
              Ends: {new Date(cmp.endsAt).toLocaleDateString()}
            </div>
          </Card>
        ))}
      </div>
    </main>
  );
}

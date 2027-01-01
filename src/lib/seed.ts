import type { Store } from "./types.ts";

const shoes = ["40", "41", "42", "43"];
const common = { turns: true };

export const SEED: Store = {
  resources: {
    storeName: "DiDixCZAR",
    headline: "Kit for crossing Dhaka",
    intro: "Shoes, winter layers, kids' knits and things to carry. Pay in cash when it arrives.",
    announcement: "Cash on delivery in all 64 districts",
    whatsapp: "",
  },
  cash: { currency: "৳", dhakaFee: 70, outsideFee: 130, freeFrom: 3000, payments: ["Cash on delivery", "bKash", "Nagad"] },
  categories: ["Shoes Corner", "Winter Corner", "Baby & Kids", "Lifestyle"],
  products: [
    { ...common, id: "prod-101", slug: "apex-urban-runner", name: "Apex Urban Runner", category: "Shoes Corner", price: 2990, salePrice: 2450, stock: 18, badge: "Your colours", featured: true, createdAt: "2026-12-20", sizes: shoes,
      description: "A light knit runner with two layers of foam underfoot.", details: ["Breathable knit upper with a stitched overlay", "Dual-density sole that takes the shock out of broken footpaths", "Pick the knit and the tab colour yourself"] },
    { ...common, id: "prod-102", slug: "stealth-leather-loafer", name: "Stealth Leather Loafer", category: "Shoes Corner", price: 3800, salePrice: 3200, stock: 12, featured: true, createdAt: "2026-12-18", sizes: shoes,
      description: "A slip-on for office days, in dark matte leather.", details: ["Matte-finish upper with a stitched strap", "Memory-foam footbed", "Non-slip outsole"] },
    { ...common, id: "prod-201", slug: "thermal-core-hoodie", name: "Thermal Core Hoodie", category: "Winter Corner", price: 2100, salePrice: 1650, stock: 25, featured: true, createdAt: "2026-12-22", sizes: ["S", "M", "L", "XL"],
      description: "Heavy brushed fleece for the ride home after sunset.", details: ["380 gsm brushed fleece", "Double-layer hood with drawcord", "Front pocket, ribbed cuffs and hem"] },
    { ...common, id: "prod-202", slug: "ridge-puffer-jacket", name: "Ridge Puffer Jacket", category: "Winter Corner", price: 3500, salePrice: 2890, stock: 9, badge: "Few left", featured: true, createdAt: "2026-12-15", sizes: ["M", "L", "XL"],
      description: "A deep-filled jacket with a high collar, for the back of a motorbike in January.", details: ["Windproof ripstop shell", "Insulated chambers from collar to hem", "Storm cuffs"] },
    { ...common, id: "prod-301", slug: "kids-soft-knit-set", name: "Kids Soft Knit Set", category: "Baby & Kids", price: 1450, salePrice: 1190, stock: 20, featured: false, createdAt: "2026-12-14", sizes: ["2-3 years", "4-5 years", "6-7 years"],
      description: "A striped top and trousers that survive a full day of running.", details: ["Soft organic cotton knit", "Two pieces, sold together", "Elastic waist"] },
    { ...common, id: "prod-302", slug: "cozy-baby-romper", name: "Cozy Baby Romper", category: "Baby & Kids", price: 890, stock: 30, featured: false, createdAt: "2026-12-10", sizes: ["0-3 months", "3-6 months", "6-12 months"],
      description: "One piece that opens at the front, for quick changes.", details: ["Snap buttons all the way down", "Soft cotton, no rough seams", "Easy to pull over a nappy"] },
    { ...common, id: "prod-401", slug: "utility-canvas-tote", name: "Utility Canvas Tote", category: "Lifestyle", price: 950, salePrice: 750, stock: 40, featured: false, createdAt: "2026-12-11", sizes: [],
      description: "Thick canvas that stands up by itself and carries a week of bazaar.", details: ["16 oz canvas with reinforced straps", "Zip pocket inside", "40 cm wide, 41 cm tall"] },
    { ...common, id: "prod-402", slug: "cryo-steel-flask", name: "Cryo Steel Flask", category: "Lifestyle", price: 1400, salePrice: 1150, stock: 22, featured: false, createdAt: "2026-12-23", sizes: [],
      description: "A double-walled flask for tea at 7 in the morning or cold water at 2.", details: ["Double-wall vacuum steel", "Cold for 24 hours, hot for 12", "Powder-coated grip, loop cap"] },
  ],
  campaigns: [
    { id: "cmp-winter", title: "Winter drop", text: "Hoodies and puffers for cold mornings.", category: "Winter Corner", endsAt: "2027-01-31" },
    { id: "cmp-footwear", title: "Street runner", text: "A runner in the colours you choose.", category: "Shoes Corner", endsAt: "2027-02-15" },
    { id: "cmp-kids", title: "Small sizes", text: "Cotton sets for babies and children.", category: "Baby & Kids", endsAt: "2027-02-28" },
  ],
};

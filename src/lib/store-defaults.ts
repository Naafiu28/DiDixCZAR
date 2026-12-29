import type { StoreState } from "./types";

function makeTacticalPoster(title: string, code: string, accent: string, bg1 = "#0f1115", bg2 = "#1a1e24"): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
    </defs>
    <rect width="640" height="480" fill="url(#bg)"/>
    <g stroke="rgba(255,255,255,0.06)" stroke-width="1">
      <line x1="0" y1="120" x2="640" y2="120"/>
      <line x1="0" y1="240" x2="640" y2="240"/>
      <line x1="0" y1="360" x2="640" y2="360"/>
      <line x1="160" y1="0" x2="160" y2="480"/>
      <line x1="320" y1="0" x2="320" y2="480"/>
      <line x1="480" y1="0" x2="480" y2="480"/>
    </g>
    <rect x="28" y="28" width="584" height="424" fill="none" stroke="${accent}" stroke-opacity="0.35" stroke-width="1.5"/>
    <circle cx="320" cy="220" r="112" fill="${accent}" fill-opacity="0.08" stroke="${accent}" stroke-opacity="0.55" stroke-width="1.5"/>
    <polygon points="320,126 402,220 320,314 238,220" fill="none" stroke="${accent}" stroke-width="2" stroke-opacity="0.75"/>
    <text x="52" y="68" fill="${accent}" font-family="monospace" font-size="18" font-weight="700" letter-spacing="3">${code}</text>
    <text x="320" y="388" text-anchor="middle" fill="#f4f2ee" font-family="Inter,Arial,sans-serif" font-size="30" font-weight="800" letter-spacing="1">${title.toUpperCase()}</text>
    <text x="320" y="422" text-anchor="middle" fill="#8b929d" font-family="monospace" font-size="14" letter-spacing="3">DIDIXCZAR // FIELD SPEC</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export const INITIAL_STORE_STATE: StoreState = {
  resources: {
    storeName: "DiDixCZAR",
    tagline: "Your Best Choice — Engineered Everyday Gear & Lifestyle",
    announcement: "DROP 2026 LIVE  //  NATIONWIDE CASH ON DELIVERY  //  SAME-DAY DISPATCH INSIDE DHAKA  //  FREE SHIPPING ABOVE ৳3,000",
    heroBadge: "SYS // 2026 TACTICAL DROP",
    heroTitle: "BUILT FOR DAILY MOVEMENT.",
    heroSubtitle:
      "Footwear, winter layers, baby & kids essentials, and everyday carry — recreated from your storefront architecture in Next.js, TypeScript, Tailwind, Framer Motion, Three.js, Node.js & PostgreSQL.",
    whatsappText: "WhatsApp Support Available 24/7",
    whatsappUrl: "#support",
  },
  cash: {
    currency: "৳",
    dhakaFee: 70,
    outsideFee: 130,
    freeShipThreshold: 3000,
    paymentMethods: ["Cash on Delivery", "bKash", "Nagad"],
  },
  categories: ["Shoes Corner", "Winter Corner", "Baby & Kids", "Lifestyle"],
  campaigns: [
    {
      id: "cmp-winter",
      slug: "winter-tactical-drop",
      title: "Winter Tactical Drop",
      subtitle: "Insulated hoodies, weatherproof puffers & thermal essentials.",
      discountTag: "UP TO 25% OFF",
      endsAt: "2027-01-31T23:59:59Z",
      accent: "#c6ff00",
      active: true,
    },
    {
      id: "cmp-footwear",
      slug: "street-runner-series",
      title: "Street Runner Series",
      subtitle: "High-traction everyday sneakers built for Dhaka streets.",
      discountTag: "NEW RELEASE",
      endsAt: "2027-02-15T23:59:59Z",
      accent: "#38bdf8",
      active: true,
    },
    {
      id: "cmp-kids",
      slug: "junior-comfort-pack",
      title: "Junior Comfort Pack",
      subtitle: "Soft organic cotton sets engineered for babies & kids.",
      discountTag: "BUNDLE DEAL",
      endsAt: "2027-02-28T23:59:59Z",
      accent: "#f59e0b",
      active: true,
    },
  ],
  showcase: [
    {
      id: "sc-01",
      title: "Night Transit Kit",
      subtitle: "Urban Runner + Insulated Flask",
      tag: "REEL // 01",
      image: makeTacticalPoster("Night Transit", "LOOKBOOK-01", "#c6ff00", "#0b0d10", "#172026"),
    },
    {
      id: "sc-02",
      title: "Winter Shell Test",
      subtitle: "Wind-resistant quilted layer",
      tag: "REEL // 02",
      image: makeTacticalPoster("Winter Shell", "LOOKBOOK-02", "#38bdf8", "#0c1220", "#172536"),
    },
    {
      id: "sc-03",
      title: "Junior Everyday",
      subtitle: "Breathable cotton knit sets",
      tag: "REEL // 03",
      image: makeTacticalPoster("Junior Knit", "LOOKBOOK-03", "#f59e0b", "#18130c", "#292014"),
    },
    {
      id: "sc-04",
      title: "Everyday Carry",
      subtitle: "Heavyweight stitched canvas tote",
      tag: "REEL // 04",
      image: makeTacticalPoster("Carry System", "LOOKBOOK-04", "#34d399", "#0b1714", "#152a25"),
    },
  ],
  products: [
    {
      id: "prod-101",
      slug: "apex-urban-runner",
      name: "Apex Urban Runner",
      category: "Shoes Corner",
      price: 2990,
      discountPrice: 2450,
      stock: 18,
      badge: "FEATURED",
      featured: true,
      description: "Lightweight breathable knit upper with dual-density shock-absorbing sole.",
      image: makeTacticalPoster("Apex Runner", "DX-SH-101", "#c6ff00"),
      popularity: 98,
      createdAt: "2026-12-20",
    },
    {
      id: "prod-102",
      slug: "stealth-leather-loafer",
      name: "Stealth Leather Loafer",
      category: "Shoes Corner",
      price: 3800,
      discountPrice: 3200,
      stock: 12,
      badge: "NEW",
      featured: true,
      description: "Matte-finish slip-on crafted with memory-foam footbed and non-slip outsole.",
      image: makeTacticalPoster("Stealth Loafer", "DX-SH-102", "#38bdf8"),
      popularity: 90,
      createdAt: "2026-12-18",
    },
    {
      id: "prod-201",
      slug: "thermal-core-hoodie",
      name: "Thermal Core Hoodie",
      category: "Winter Corner",
      price: 2100,
      discountPrice: 1650,
      stock: 25,
      badge: "HOT",
      featured: true,
      description: "Heavyweight 380gsm brushed fleece engineered for cold evening transit.",
      image: makeTacticalPoster("Thermal Hoodie", "DX-WN-201", "#c6ff00"),
      popularity: 95,
      createdAt: "2026-12-22",
    },
    {
      id: "prod-202",
      slug: "ridge-puffer-jacket",
      name: "Ridge Puffer Jacket",
      category: "Winter Corner",
      price: 3500,
      discountPrice: 2890,
      stock: 9,
      badge: "SALE",
      featured: true,
      description: "Windproof ripstop shell with insulated chambers and storm cuffs.",
      image: makeTacticalPoster("Ridge Puffer", "DX-WN-202", "#38bdf8"),
      popularity: 92,
      createdAt: "2026-12-15",
    },
    {
      id: "prod-301",
      slug: "kids-soft-knit-set",
      name: "Kids Soft Knit Set",
      category: "Baby & Kids",
      price: 1450,
      discountPrice: 1190,
      stock: 20,
      badge: "SOFT",
      featured: false,
      description: "Ultra-soft organic cotton two-piece designed for active toddlers.",
      image: makeTacticalPoster("Kids Knit Set", "DX-BK-301", "#f59e0b"),
      popularity: 85,
      createdAt: "2026-12-14",
    },
    {
      id: "prod-302",
      slug: "cozy-baby-romper",
      name: "Cozy Baby Romper",
      category: "Baby & Kids",
      price: 890,
      stock: 30,
      badge: "TOP",
      featured: false,
      description: "Hypoallergenic snap-button romper built for easy daily changes.",
      image: makeTacticalPoster("Baby Romper", "DX-BK-302", "#34d399"),
      popularity: 88,
      createdAt: "2026-12-10",
    },
    {
      id: "prod-401",
      slug: "utility-canvas-tote",
      name: "Utility Canvas Tote",
      category: "Lifestyle",
      price: 950,
      discountPrice: 750,
      stock: 40,
      badge: "",
      featured: false,
      description: "16oz reinforced canvas carryall with internal zip vault pocket.",
      image: makeTacticalPoster("Utility Tote", "DX-LF-401", "#c6ff00"),
      popularity: 80,
      createdAt: "2026-12-11",
    },
    {
      id: "prod-402",
      slug: "cryo-steel-flask",
      name: "Cryo Steel Flask",
      category: "Lifestyle",
      price: 1400,
      discountPrice: 1150,
      stock: 22,
      badge: "NEW",
      featured: false,
      description: "Double-wall vacuum stainless flask keeping drinks cold 24h or hot 12h.",
      image: makeTacticalPoster("Cryo Flask", "DX-LF-402", "#38bdf8"),
      popularity: 86,
      createdAt: "2026-12-23",
    },
  ],
};

/**
 * DiDixCZAR — Default editable store state (Products, Categories, Cash/Delivery & Resources).
 * Everything persists in localStorage and can be edited live inside the "Manage Store" CMS drawer.
 */
function makeCardSvg(label, bg1, bg2) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${bg1}"/><stop offset="100%" stop-color="${bg2}"/>
    </linearGradient></defs>
    <rect width="600" height="450" fill="url(#g)"/>
    <circle cx="480" cy="110" r="130" fill="rgba(255,255,255,0.10)"/>
    <circle cx="120" cy="370" r="95" fill="rgba(255,255,255,0.08)"/>
    <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle"
      fill="#ffffff" font-family="Segoe UI,Arial,sans-serif" font-size="36" font-weight="800">${label}</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

window.DIDIXCZAR_DEFAULTS = {
  resources: {
    storeName: "DiDixCZAR",
    announcement: "Nationwide Cash on Delivery • Free shipping on orders over ৳3,000 • 1–2 days inside Dhaka",
    heroBadge: "NEW SEASON COLLECTION",
    heroTitle: "Everyday Style, Delivered to Your Doorstep",
    heroSubtitle: "Curated footwear, winter essentials, baby & kids picks, and modern lifestyle goods — with full live control over product types, cash/pricing, and store resources.",
    heroImage: makeCardSvg("DiDixCZAR Collection", "#0f766e", "#134e4a"),
    supportContact: "WhatsApp / Call: +880 1XXX-XXXXXX (replace in Manage Store)",
  },
  cash: {
    currency: "৳",
    dhakaFee: 70,
    outsideFee: 130,
    freeShipThreshold: 3000,
    paymentMethods: ["Cash on Delivery", "bKash", "Nagad"],
  },
  categories: ["Footwear", "Winter Wear", "Baby & Kids", "Lifestyle"],
  products: [
    {
      id: "p-101",
      name: "Urban Runner Sneakers",
      category: "Footwear",
      price: 2450,
      oldPrice: 2990,
      stock: 18,
      badge: "HOT",
      description: "Lightweight breathable mesh sneakers for daily commute and casual wear.",
      image: makeCardSvg("Urban Runner", "#1e293b", "#0f766e"),
    },
    {
      id: "p-102",
      name: "Classic Leather Loafers",
      category: "Footwear",
      price: 3200,
      oldPrice: 3800,
      stock: 12,
      badge: "NEW",
      description: "Soft cushioned insole slip-ons crafted for smart-casual comfort.",
      image: makeCardSvg("Leather Loafers", "#451a03", "#92400e"),
    },
    {
      id: "p-201",
      name: "Thermal Fleece Hoodie",
      category: "Winter Wear",
      price: 1650,
      oldPrice: 2100,
      stock: 25,
      badge: "WINTER",
      description: "Heavyweight brushed-fleece pullover built for crisp evening warmth.",
      image: makeCardSvg("Fleece Hoodie", "#1e3a8a", "#0f172a"),
    },
    {
      id: "p-202",
      name: "Quilted Puffer Jacket",
      category: "Winter Wear",
      price: 2890,
      oldPrice: 3500,
      stock: 9,
      badge: "SALE",
      description: "Wind-resistant shell with cozy insulated lining and zippered pockets.",
      image: makeCardSvg("Puffer Jacket", "#334155", "#0e7490"),
    },
    {
      id: "p-301",
      name: "Kids Soft Knit Set",
      category: "Baby & Kids",
      price: 1190,
      oldPrice: 1450,
      stock: 20,
      badge: "SOFT",
      description: "Gentle cotton-blend two-piece set designed for toddlers and kids.",
      image: makeCardSvg("Kids Knit Set", "#be185d", "#701a75"),
    },
    {
      id: "p-302",
      name: "Cozy Baby Romper",
      category: "Baby & Kids",
      price: 890,
      oldPrice: 0,
      stock: 30,
      badge: "TOP",
      description: "Snap-button organic cotton romper for easy everyday comfort.",
      image: makeCardSvg("Baby Romper", "#047857", "#065f46"),
    },
    {
      id: "p-401",
      name: "Minimal Canvas Tote",
      category: "Lifestyle",
      price: 750,
      oldPrice: 950,
      stock: 40,
      badge: "",
      description: "Durable stitched everyday carryall with inner zip organizer pocket.",
      image: makeCardSvg("Canvas Tote", "#b45309", "#78350f"),
    },
    {
      id: "p-402",
      name: "Insulated Steel Flask",
      category: "Lifestyle",
      price: 1150,
      oldPrice: 1400,
      stock: 22,
      badge: "NEW",
      description: "Double-wall vacuum flask keeping drinks cold 24h or hot 12h.",
      image: makeCardSvg("Steel Flask", "#0369a1", "#1e293b"),
    },
  ],
};

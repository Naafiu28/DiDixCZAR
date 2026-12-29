export interface Product {
  id: string;
  slug: string;
  name: string;
  category: string;
  price: number;
  discountPrice?: number;
  stock: number;
  badge?: string;
  featured: boolean;
  description: string;
  image: string;
  popularity: number;
  createdAt: string;
}

export interface Campaign {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  discountTag: string;
  endsAt: string;
  accent: string;
  active: boolean;
}

export interface ShowcaseItem {
  id: string;
  title: string;
  subtitle: string;
  tag: string;
  image: string;
}

export interface CashConfig {
  currency: string;
  dhakaFee: number;
  outsideFee: number;
  freeShipThreshold: number;
  paymentMethods: string[];
}

export interface SiteResources {
  storeName: string;
  tagline: string;
  announcement: string;
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  whatsappText: string;
  whatsappUrl: string;
}

export interface StoreState {
  resources: SiteResources;
  cash: CashConfig;
  categories: string[];
  products: Product[];
  campaigns: Campaign[];
  showcase: ShowcaseItem[];
}

export interface CartLine {
  productId: string;
  quantity: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: string;
  price: number;
  salePrice?: number;
  stock: number;
  badge?: string;
  featured: boolean;
  description: string;
  details: string[];
  /** Empty when there is nothing to choose, as with a flask. */
  sizes: string[];
  /** Set on the eight studio products, which have 24 photographs to turn through. */
  turns: boolean;
  /** A picture address for products added in the manager. */
  image?: string;
  createdAt: string;
}

export interface Campaign {
  id: string;
  title: string;
  text: string;
  category: string;
  endsAt: string;
}

export interface Cash {
  currency: string;
  dhakaFee: number;
  outsideFee: number;
  freeFrom: number;
  payments: string[];
}

export interface Resources {
  storeName: string;
  headline: string;
  intro: string;
  announcement: string;
  /** Digits with country code. The WhatsApp button stays hidden while this is empty. */
  whatsapp: string;
}

export interface Store {
  resources: Resources;
  cash: Cash;
  categories: string[];
  products: Product[];
  campaigns: Campaign[];
}

export interface Finish {
  knit: string;
  tab: string;
}

export interface CartLine {
  id: string;
  size: string;
  quantity: number;
  finish?: Finish;
}

export type Zone = "dhaka" | "outside";

export interface OrderInput {
  name: string;
  phone: string;
  address: string;
  zone: Zone;
  payment: string;
  lines: CartLine[];
}

export interface OrderLine extends CartLine {
  name: string;
  price: number;
}

export interface Order {
  code: string;
  at: string;
  name: string;
  phone: string;
  address: string;
  zone: Zone;
  payment: string;
  lines: OrderLine[];
  subtotal: number;
  delivery: number;
  total: number;
}

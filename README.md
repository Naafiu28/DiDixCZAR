<p align="center">
  <img src="assets/images/hero-banner.png" alt="DiDixCZAR — Next.js Tactical E-Commerce Storefront" width="100%" />
</p>

<p align="center">
  <a href="https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FNaafiu28%2FDiDixCZAR">
    <img src="https://vercel.com/button" alt="Deploy with Vercel" />
  </a>
</p>

## Overview

**DiDixCZAR v2.0** is a full-stack **tactical-inspired Cash-on-Delivery lifestyle e-commerce storefront** modeled after your supplied storefront architecture (`index.html`, `campaigns.html`, `site-content.js`, `showcase.js`) and engineered on a modern production stack:

| Layer | Technology |
| :--- | :--- |
| **Framework** | **Next.js 14** (App Router) |
| **Language** | **TypeScript** (`strict: true`) |
| **Styling** | **Tailwind CSS** (obsidian `#08090a`, graphite `#121417`, volt `#c6ff00`, bone `#f4f2ee` grid aesthetic) |
| **UI Components** | **shadcn/ui** primitives (`class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react`) |
| **Animations** | **Framer Motion** (reveals, hover lifts, spring slide-over drawers) |
| **3D Graphics** | **Three.js** (interactive WebGL tactical prism & particle field in the hero) |
| **Backend API** | **Node.js** via Next.js App Router route handlers (`/api/health`, `/api/products`, `/api/campaigns`, `/api/orders`) |
| **Database** | **PostgreSQL** (`prisma/schema.prisma` + `sql/schema_postgresql.sql`) |

## Key Storefront & CMS Modules

- **Announcement Ticker** & sticky tactical navbar with brand logo, live search, wishlist, cart, and Store Manager CMS trigger
- **3D Interactive Hero** powered by Three.js + Framer Motion
- **Campaigns / Drops** section + dedicated `/campaigns` route
- **Featured Products** showcase grid
- **Filterable & Paginated Catalog** (category filter, sort by popularity/price/newest, search, pagination)
- **Social Proof Banner** (`500+ Happy Customers`, `4.8★ Average Rating`, `100% Genuine`, `5% Return Rate`)
- **Why Choose DiDixCZAR** 4-card strip & **See It in Real Life** lookbook showcase
- **Slide-Over Cart & COD Checkout** (Dhaka / Outside Dhaka delivery fee, free-shipping threshold, Cash on Delivery / bKash / Nagad, validated by `POST /api/orders`)
- **Built-In Live Store Manager CMS** — edit **Products**, **Product Types/Categories**, **Cash & Delivery Settings**, and **Site Resources** in real time (`localStorage` persisted)

## Quick Start

```bash
npm install
cp .env.example .env.local   # Optional: set DATABASE_URL for PostgreSQL
npm run dev
```

Open **http://localhost:3000**.

## Deploy to Vercel (One Click)

1. Click **[Deploy with Vercel](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FNaafiu28%2FDiDixCZAR)**.
2. Vercel auto-detects **Next.js 14**, builds with `npm run build`, and deploys your live `https://*.vercel.app` URL.

## License

MIT License — see [LICENSE](LICENSE).

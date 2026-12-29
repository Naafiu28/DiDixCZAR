<p align="center">
  <img src="assets/images/hero-banner.png" alt="DiDixCZAR — Lifestyle Storefront & Live CMS" width="100%" />
</p>

<p align="center">
  <img src="assets/badges/html.svg" alt="HTML5 / CSS3 / JS" />
  <img src="assets/badges/vercel.svg" alt="Vercel Ready" />
  <img src="assets/badges/cod.svg" alt="Cash on Delivery" />
  <img src="assets/badges/tests.svg" alt="pytest 2 passed" />
  <img src="assets/badges/license.svg" alt="MIT License" />
</p>

<p align="center">
  <a href="https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FNaafiu28%2FDiDixCZAR">
    <img src="https://vercel.com/button" alt="Deploy with Vercel" />
  </a>
</p>

## Overview

**DiDixCZAR** is a modern, **Cash-on-Delivery (COD)** lifestyle e-commerce storefront inspired by [safaworldbd.com](https://safaworldbd.com) — rebuilt cleanly as a **zero-build static web app** with a built-in **Live Store Manager CMS** where you can edit everything in real time right from the browser:

- **Products:** Add, edit, delete, set price/old price, stock, badge (`HOT`, `NEW`, `SALE`), description, and image URL.
- **Product Types (Categories):** Add or remove categories (defaults: *Footwear*, *Winter Wear*, *Baby & Kids*, *Lifestyle*).
- **Cash & Delivery Settings:** Change currency symbol (`৳`, `$`, etc.), Inside Dhaka fee, Outside Dhaka fee, free-delivery threshold, and payment methods (*Cash on Delivery*, *bKash*, *Nagad*).
- **Site Resources:** Edit store name, announcement bar, hero badge/title/subtitle/image URL, and WhatsApp/support contact.
- **Backup / Restore:** Export or import your entire store configuration as JSON, or reset to factory defaults.

All edits persist automatically in `localStorage`.

## Shopping Features

- Responsive announcement bar, sticky header, live search, category pills & price/name sorting.
- Slide-over shopping cart with quantity stepper, delivery zone switcher, payment method selector, automatic free-shipping threshold math, and instant COD order confirmation (demo mode).
- Clean mobile-first responsive CSS with zero external frameworks or build steps.

## Deploy to Vercel (One Click)

1. Click **[Deploy with Vercel](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FNaafiu28%2FDiDixCZAR)**.
2. Sign in to Vercel and confirm the import of `Naafiu28/DiDixCZAR` (`vercel.json` is preconfigured for instant static hosting).
3. Click **Deploy** — Vercel will generate your live `https://*.vercel.app` URL and auto-deploy on every push to `main`.

## Local Preview & Tests

Open `index.html` directly in any browser (or serve it with `python -m http.server 8000`).

```bash
python -m pytest tests -v
```

## License

MIT License — see [LICENSE](LICENSE).

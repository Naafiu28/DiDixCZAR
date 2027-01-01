# DiDixCZAR

An online store for shoes, winter layers, kids' clothes and everyday carry in Bangladesh, with cash on delivery. The front page lets you pick the knit and tab colours of a running shoe and turn it in 3D before you buy it. Behind the shop is a manager where the owner changes products, product types, prices, delivery costs and the words on the page.

**[Visit the store](https://naafiu28.github.io/DiDixCZAR/)** or go straight to **[the manager](https://naafiu28.github.io/DiDixCZAR/manage/)** and change something. The live version is a demo: your orders and changes stay in your browser.

![The home page: the headline Kit for crossing Dhaka next to a pair of grey-green running shoes with an orange tab, above a bar with colour swatches, sizes and an Add to bag button](assets/home.webp)

[![CI](https://github.com/Naafiu28/DiDixCZAR/actions/workflows/ci.yml/badge.svg)](https://github.com/Naafiu28/DiDixCZAR/actions/workflows/ci.yml)

## What is in it

- **A shoe you can recolour.** The 3D model is coloured on the graphics card, so five knits and four tabs need one small file. Without 3D support the photograph stays in place.
- **Products you can turn.** Every product was photographed from 24 sides. Drag it, or use the arrow keys.
- **Checkout for Bangladesh.** Cash on delivery, bKash or Nagad. ৳70 inside Dhaka, ৳130 elsewhere, free from ৳3,000. Phone numbers can be typed in Bangla digits.
- **A manager.** Products, types, cash and delivery, campaigns, words and orders. It refuses mistakes such as a sale price above the normal price.
- **A server that does not trust the browser.** It looks up every price itself, checks the stock, and saves the order and the stock in one step.

![The shop with products hanging from a webbing strap, the page of a puffer jacket, and the front page on a phone](assets/shop.webp)

![The manager with the list of products and the form for the runner](assets/manager.webp)

## Run it

You need Node.js 22 or newer.

```bash
git clone https://github.com/Naafiu28/DiDixCZAR.git
cd DiDixCZAR
npm install
npm run dev
```

Open http://localhost:3000. Without a database the server keeps everything in memory and forgets it on restart.

### Keep the orders in PostgreSQL

1. Copy `.env.example` to `.env.local`. Fill in `DATABASE_URL`, and choose an `ADMIN_TOKEN` of 12 characters or more. That is the password for `/manage`.
2. Create the tables: `DATABASE_URL=… npm run db:setup`
3. Start it with `npm run build && npm start`. The first visit fills the empty database with the starting products.

It runs anywhere Node.js does. On [Vercel](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FNaafiu28%2FDiDixCZAR&env=DATABASE_URL,ADMIN_TOKEN), add a PostgreSQL database and the same two settings.

## How it is built

| Part | What it uses |
| :--- | :--- |
| Pages | Next.js 16, React 19, TypeScript |
| Look | Tailwind CSS 4, with components in the style of shadcn/ui on Radix |
| Movement | Framer Motion for the bag and the shop, Three.js for the runner |
| Server | Next.js route handlers on Node.js: `/api/store`, `/api/orders`, `/api/health` |
| Storage | PostgreSQL 15 or newer, or memory |

```text
src/lib/shop.ts            prices, stock, delivery and every check, used by the server and the demo
src/lib/seed.ts            the starting products, campaigns and settings
src/lib/db.ts              PostgreSQL and in-memory storage
src/lib/store-context.tsx  the bag and the store in the browser
src/lib/runner-scene.ts    the 3D runner
src/app/                   the pages and the API
src/components/            the screens
sql/schema.sql             the tables
```

The live demo is the same code built as plain files: `DEMO=1 npm run build`.

## Tests

```bash
npm test          # prices, stock, tampered bags, phone numbers, the manager's checks
npm run test:api  # talks to a running server, including 30 people after the last jackets
```

On every push GitHub Actions runs these in memory and on a real PostgreSQL, then builds the demo and shops in it with Chrome: on a phone, with the keyboard, and as the manager.

## Credits

The products do not exist. They were sewn by a cloth simulator and photographed by a path tracer, both in [DeshThread's studio](https://github.com/Naafiu28/DeshThread/tree/main/studio). Typefaces: [Saira](https://github.com/Omnibus-Type/Saira) and the taka sign from [Anek Bangla](https://github.com/EkType/Anek), both under the SIL Open Font License.

[MIT License](LICENSE)

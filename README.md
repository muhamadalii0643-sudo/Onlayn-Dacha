# OnlaynDacha — Dacha va Kottejlarni Onlayn Bron Qilish Platformasi

**OnlaynDacha** — Oʻzbekistonning mashhur dam olish maskanlaridagi (Chorvoq, Chimyon, Amirsoy, Sijjak, Xumson, Zomin) dachalarni qidirish, narx hisoblash va onlayn bron qilish uchun toʻliq full-stack loyiha.

## Texnologiyalar
- **Frontend**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Jest + Testing Library
- **Backend**: NestJS 11, TypeScript, JWT (Access + Refresh token rotation), Swagger (`@nestjs/swagger`), Helmet, Throttler, PostgreSQL (`pg`) / JSON fallback
- **Monitoring**: `/api/v1/health`, `/api/v1/metrics` (Prometheus), `/api/v1/monitoring/summary`, structured JSON logging (`x-request-id`)
- **SEO (Google qidiruv uchun)**: SSR metadata, `sitemap.xml`, `robots.txt`, `manifest.webmanifest`, OpenGraph, Schema.org JSON-LD (`WebSite`, `Organization`, `LodgingBusiness`)
- **CI/CD & Deploy**: GitHub Actions (`ci.yml`, `cd.yml`), Vercel (`vercel.json`), Netlify (`netlify.toml`), Render (`render.yaml`)

## Tezkor ishga tushirish (Local)

### 1. Backend (NestJS + Swagger)
```bash
cd backend
npm install
npm run start:dev
```
- API: `http://localhost:4000/api/v1`
- **Swagger Docs**: `http://localhost:4000/api/docs`
- Healthcheck: `http://localhost:4000/api/v1/health`
- Prometheus metrics: `http://localhost:4000/api/v1/metrics`

### 2. Frontend (Next.js)
```bash
cd frontend
npm install
npm run dev
```
- Sayt: `http://localhost:3000`
- Monitoring sahifasi: `http://localhost:3000/monitoring`
- Sitemap: `http://localhost:3000/sitemap.xml`
- Robots: `http://localhost:3000/robots.txt`

### Sinov hisoblari (Seed)
- **Mehmon (USER)**: `user@onlayndacha.uz` / `User1234!`
- **Dacha egasi (OWNER)**: `owner@onlayndacha.uz` / `Owner1234!`
- **Admin**: `admin@onlayndacha.uz` / `Admin1234!`

## Testlar (Jest)
```bash
npm run test:backend
npm run test:backend:e2e
npm run test:frontend
```

## Deploy qoʻllanmasi

### Backend → Render
1. GitHub reposini Render Dashboard'ga ulang (**New Blueprint Instance** → `render.yaml` avtomatik taniladi).
2. `render.yaml` avtomatik ravishda `onlayndacha-api` Web Service va `onlayndacha-db` PostgreSQL bazasini yaratadi.
3. Healthcheck yoʻli: `/api/v1/health`.

### Frontend → Vercel yoki Netlify
- **Vercel**: Root Directory sifatida `frontend` ni tanlang (`frontend/vercel.json` tayyor). Environment variables:
  - `NEXT_PUBLIC_API_URL=https://<sizning-render-app>.onrender.com/api/v1`
  - `NEXT_PUBLIC_SITE_URL=https://<sizning-domeningiz>`
  - `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=<google-token>`
- **Netlify**: `frontend/netlify.toml` tayyor. Xuddi shu environment variable'larni kiriting.

### Google qidiruvdan chiqishi (SEO)
1. Domen ulangach, [Google Search Console](https://search.google.com/search-console) ga kiring va domenni tasdiqlang (`NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`).
2. `https://<domeningiz>/sitemap.xml` manzilini Sitemaps boʻlimiga qoʻshing.
3. Har bir dacha sahifasi SSR metadata va `LodgingBusiness` JSON-LD bilan Google Rich Results uchun tayyor.

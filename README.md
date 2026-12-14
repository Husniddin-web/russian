# Rus tili o'rganish platformasi

O'zbek tilida so'zlashuvchilar uchun rus tilini noldan o'rganish platformasi.
Bitta Next.js full-stack ilova: sahifalar, API (route handler'lar) va MongoDB.

## Ishga tushirish

```bash
cp .env.example .env   # MONGODB_URI, ADMIN_USERNAME, ADMIN_PASSWORD
npm install
npm run dev            # http://localhost:3000
```

Admin panel: `/admin` — `.env` dagi login va parol bilan kiriladi.

## Buyruqlar

- `npm run dev` — dev server
- `npm run build` — production build
- `npm run typecheck` — TypeScript tekshiruvi
- `npm run lint` — ESLint

## Tuzilma

```
src/
  app/(learn)/      o'quvchi sahifalari (dashboard, vocabulary, grammar, ...)
  app/admin/        admin panel (login + himoyalangan bo'lim)
  app/api/          REST API (route handler'lar)
  components/ui/    umumiy UI komponentlar
  components/layout navigatsiya va sahifa qobig'i
  features/         bo'limlarga tegishli komponentlar
  lib/              db, auth, API yordamchilari, konstantalar
  models/           Mongoose modellari
  server/           server tomonidagi biznes mantiq
  proxy.ts          /admin va /api/admin himoyasi
```

# LifeLogAI — frontend

Kaloriya AI web ilovasi: telefon birinchi, Apple uslubida («Klinika» ranglari), o'zbek tilida.
Backend (`LifeLogAi`) bilan faqat `/api/v1` orqali gaplashadi.

## Ishga tushirish

```bash
npm install
cp .env.example .env     # kerak bo'lsa to'ldiring
npm run dev              # http://localhost:5173
```

Dev rejimda `/api` so'rovlari Vite proxy orqali `http://localhost:8080` ga boradi (CORS kerak emas).

Backend `.env` da kerak: `WEB_JWT_SECRET` (≥ 32 bayt), `WEB_ALLOWED_ORIGINS` (prod frontend manzili), Telegram kirish uchun `TELEGRAM_BOT_TOKEN`.

## O'zgaruvchilar

| Nom | Vazifasi |
|---|---|
| `VITE_API_URL` | Backend manzili (standart `/api/v1`) |
| `VITE_GOOGLE_CLIENT_ID` | Google Sign-In Client ID. Bo'sh bo'lsa Google tugmasi ko'rinmaydi. Frontend origin'i Google Cloud'da "Authorized JavaScript origins" ga qo'shilgan bo'lishi kerak. |
| `VITE_TELEGRAM_BOT` | Telegram Login Widget uchun bot username'i (`@` siz). Bo'sh bo'lsa Telegram tugmasi ko'rinmaydi. Domen BotFather'da `/setdomain` bilan ruxsat etilgan bo'lishi kerak. |

**Prod'da:** `VITE_*` qiymatlari build paytida bundle ichiga yoziladi, shuning uchun ularni GitHub'da Settings → Secrets and variables → Actions → **Variables** ga qo'shing (`VITE_GOOGLE_CLIENT_ID`, `VITE_TELEGRAM_BOT`). Qiymat o'zgarsa, yangi deploy kerak. Telegram Mini App ichida sayt `initData` orqali avtomatik kiradi (backend `POST /auth/telegram-webapp`).

## Buyruqlar

| Buyruq | Vazifasi |
|---|---|
| `npm run dev` | Dev server |
| `npm run typecheck` | TypeScript tekshiruvi |
| `npm run lint` | ESLint |
| `npm run format` | Prettier |
| `npm run build` | Tekshiruv + production build (`dist/`) |

## Tuzilma

```
src/app        router, provider'lar, qobiq (AppShell, TabBar)
src/pages      sahifalar (faqat yig'adi)
src/features   auth, profile, day, meals, weight, admin  (api.ts, hooks.ts, components/)
src/shared     api (client, errors), ui (umumiy komponentlar), lib
src/styles     tokens.css (dizayn qiymatlari), base.css
```

Qatlam qoidasi: `pages → features → shared`. Dizayn qoidalari — `DESIGN.md`; rang, radius va bo'shliqlar faqat `tokens.css` o'zgaruvchisi orqali ishlatiladi.
`demo/` — dastlabki HTML maketlar (ilovaga ta'sir qilmaydi).

# LifeLogAI — frontend: dizayn hujjati

- **Sana:** 2026-12-17
- **Holat:** tasdiq kutilmoqda
- **Belgilar:** **[Siz]** — egasining qarori, **[Claude]** — taklif (o'zgartirish mumkin), **[Builder]** — quruvchi hal qiladi
- **Bog'liq:** `../../../DESIGN.md` (vizual qoidalar: ranglar, shriftlar), backend API hujjati `../LifeLogAi/docs/api-documentation/` (shartnoma), `demo/` (tashlab yuboriladigan maketlar, faqat ko'rish uchun).

## 1. Nima va nima uchun
Botdagi hamma narsa (ovqat qo'shish, AI savollari, tarix, bugun/hafta, vazn, profil, admin) brauzerda ham ishlashi kerak [Siz]. Frontend — alohida loyiha, backend'ga faqat `/api/v1` orqali ulanadi [Siz]. Birinchi navbatda **telefon** [Siz]: foydalanuvchilar botdan kelgan, telefondan foydalanadi. Oldida **tanishtiruvchi sahifa** [Siz] — nima qilishini ko'rsatib, "Boshlash" bilan kirishga olib boradi.

## 2. Maqsadlar
- Apple uslubidagi chiroyli dizayn, «Klinika» ranglari (№9), och va qorong'i rejim [Siz].
- Toza, tartibli, bir xil uslubdagi kod; tayyor kutubxonalardan foydalanish, o'zimiz qayta yozmaslik [Siz].
- Backend'dagi barcha foydalanuvchi va admin imkoniyatlari.
- Hammasi o'zbek tilida (lotin).

## 3. Maqsad emas
- Email tasdiqlash, parolni tiklash, to'lov, web push (backend'da yo'q).
- Server tomonida render (SSR), qidiruv tizimlari uchun optimallash: keyingi ish.
- Deploy, nginx, CI [Siz: devops'ni o'zi qiladi].
- Ikkita akkauntni birlashtirish (backend'da yo'q).
- Boshqa tillar (rus, ingliz).

## 4. Anti-maqsadlar
- Ikkinchi yorqin rang, gradient, soya: Apple uslubi buziladi.
- Bir xil mantiqni ikki joyga yozish; "tartibsiz, chalkash" kod [Siz].
- Tokenlarning logda/URL'da ko'rinishi; refresh so'rovlari to'qnashib sessiyani bekor qilishi (hujjatda ogohlantirilgan).
- Kompyuterda telefon maketi cho'zilib qolishi.

## 5. Yondashuvlar
Tanlangan: **A — React + Vite + TypeScript** [Siz, tasdiqlangan]. Rad etilgan: Next.js (backend alohida va token bilan, SSR foyda bermaydi, murakkablik ortadi), Vue (ekotizim kichikroq).

## 6. Dizayn

### 6.1 Kutubxonalar (tayyorini ishlatamiz) [Claude]
| Vazifa | Kutubxona | Nima uchun |
|---|---|---|
| Asos | React 19, Vite, TypeScript (strict) | Tanlangan stek |
| Sahifalar | React Router (v7, data-router emas, oddiy) | Standart |
| Server ma'lumoti, keshlash, mutatsiya | TanStack Query | Yuklanish/xato/qayta urinish tayyor |
| Formalar va tekshiruv | React Hook Form + Zod | Backend chegaralari (parol 8–72, gramm 1–5000...) bir joyda sxema |
| Pastdan chiqadigan oyna, dialog | Radix UI Dialog | Fokus va klaviatura tayyor (kirish imkoniyati) |
| Ikonkalar | lucide-react | Yengil, bir xil chiziq |
| Shrift | @fontsource-variable/inter | Apple bo'lmagan qurilmalar uchun zaxira |
| Uslub | Oddiy CSS: `tokens.css` + komponent yonidagi CSS Modules | Demodagi dizayn deyarli o'zgarishsiz ko'chadi; Tailwind kerak emas [Claude] |
| Sana | `Intl` (brauzer ichida) | Kutubxona kerak emas |
| Grafik (halqa, hafta ustunlari, vazn chizig'i) | O'zimiz yozgan kichik SVG komponentlar | 3 ta oddiy shakl uchun og'ir kutubxona ortiqcha |
| Sifat | ESLint + Prettier | Bir xil uslub |

Yangi kutubxona qo'shishdan oldin: "shu ishni 20 qatordan kam kod yoki brauzerning o'zi qiladimi?" deb tekshiriladi [Builder].

### 6.2 Kod uslubi (majburiy) [Siz: "tartibli, chalkash emas"]
- **Tuzilma** (qatlamli, har narsa o'z joyida):
```
src/
  app/            main.tsx, providers, router, layout (AppShell, TabBar)
  pages/          Landing, Login, Today, History, Weight, Profile, Admin* (faqat sahifani yig'adi, mantiq yo'q)
  features/       auth/ meals/ day/ weight/ profile/ admin/
                    api.ts       (shu bo'lim endpointlari)
                    hooks.ts     (TanStack Query hook'lari)
                    schemas.ts   (Zod)
                    components/  (shu bo'limga xos UI)
  shared/
    api/          client.ts (fetch, token, refresh), errors.ts (code → o'zbekcha matn), types.ts
    ui/           Button, Card, Chip, Sheet, Ring, ListRow, Input, Skeleton... (DESIGN.md komponentlari)
    lib/          format.ts (kcal, gramm, sana), theme.ts
  styles/         tokens.css (DESIGN.md qiymatlari), base.css
```
- **Qoidalar:** TypeScript `strict`, `any` yo'q; bitta fayl — bitta vazifa; komponent ≤ ~120 qator, undan oshsa bo'linadi; nomlar: komponent `PascalCase.tsx`, hook `useX`, fayllar `camelCase.ts`; import tartibi (kutubxona → `@/` → nisbiy) ESLint'da; `@/` alias `src/` ga.
- **Qatlam chegarasi:** `pages` → `features` → `shared`. `shared` hech qachon `features` ni import qilmaydi; `features` bir-birini faqat o'zining `index.ts` orqali.
- **Dizayn tokenlari:** rang/radius/bo'shliq faqat CSS o'zgaruvchisi; komponent ichida `#hex` va sehrli `px` yo'q.
- **API:** komponent `fetch` chaqirmaydi: faqat `features/*/hooks.ts`. Backend javobi (`{success,data}`) `client.ts` da ochiladi, xato `ApiError(code,status)` bo'ladi.
- **Izoh va sarlavha:** har fayl boshida `Created by: Abdulbosit` (backend uslubi) [Claude]; izoh faqat "nima uchun" ni aytadi, "nima"ni emas.
- **Ishni boshlash:** har bir vazifa `ponytail` skill'idan boshlanadi (eng kam kod, ortiqcha abstraksiya yo'q) [Claude, backend hujjatidagi qoidaga mos].
- **Testlar:** yangi test yozilmaydi [Claude: backend'dagi `no-new-tests` qoidasiga mos, tasdiqlash kerak]; tekshiruv — `tsc`, `eslint`, `vite build` va brauzerda qo'lda ko'rish.

### 6.3 Auth va API [backend shartnomasidan]
- Tokenlar: `accessToken` (15 daq) xotirada (modul o'zgaruvchisi), `refreshToken` `localStorage` da [Claude: backend cookie ishlatmaydi; XSS xavfini kamaytirish uchun CSP va faqat o'z kodimiz].
- `client.ts` har so'rovga `Authorization: Bearer` qo'yadi. 401 kelsa **bitta** umumiy refresh so'rovi (promise ulashiladi, aks holda "qayta ishlatilgan" deb sessiya bekor bo'ladi), so'ng asl so'rov bir marta takrorlanadi. Refresh ham 401 bo'lsa — chiqib, login sahifasiga.
- Dev: Vite proxy `/api` → `http://localhost:8080` (CORS muammosisiz). Prod: `VITE_API_URL`.
- Telegram Login Widget skripti login sahifasida; bot username'i `VITE_TELEGRAM_BOT` dan [Builder: BotFather domen ruxsati kerak, egasi o'zi qiladi].
- Xato kodlari (`AI_LIMIT_USER`, `NOT_FOOD`, `RATE_LIMITED`, `MEAL_NOT_ACTIVE`...) o'zbekcha matnga `errors.ts` da; `429` da `Retry-After` ko'rsatiladi.

### 6.4 Ekranlar
- **Tanishtiruvchi sahifa** (`/`): hero, telefon maketi (Bugun ekrani), 3 qadam, AI savoli maketi, yakuniy "Boshlash". Narx bo'limi yo'q. Kirgan odam `/` ga kirsa ilovaga yo'naltiriladi.
- **Kirish** (`/kirish`): email+parol (kirish/ro'yxatdan o'tish almashadi), Telegram tugmasi.
- **Bugun**: kaloriya halqasi (norma / sarf), makrolar, ovqatlar ro'yxati, "Ovqat qo'shish". Profil to'liq bo'lmasa avval profil to'ldirish taklif qilinadi.
- **Ovqat qo'shish** (sheet): rasm (5 tagacha) yoki matn → AI tahlil (yuklanish holati) → savol(lar) (tugmalar/matn, o'tkazib yuborish) → karta: taomlar, gramm tuzatish, nom, taom qo'shish/o'chirish, ovqat turi → «Yedim» / «Bekor qilish». Eskirgan qoralama (`MEAL_NOT_ACTIVE`) tushunarli xabar bilan yopiladi. Limit tugasa — tarif va qolgan token haqida xabar.
- **Tarix**: kunlar bo'yicha, kunni ochsa ovqatlar, ovqatni ochib ko'rish/rasm.
- **Hafta**: haftalik hisobot (kunlar ustunlari) — Tarix ichida.
- **Vazn**: yozish va tarix chizig'i.
- **Profil**: jins, yosh, bo'y, vazn, faollik, maqsad, norma (hisoblangan yoki qo'lda), eslatma, tarif va limit, chiqish, email+parol qo'shish, Telegram ulash.
- **Admin** (rol `ADMIN`): odamlar (rol, taqiqlash, limit, tarif), statistika, bepul chegara, AI model. Telefonda ro'yxat, ≥ 900px da jadval.

### 6.5 Ishni qavatlarga bo'lish (reja tuzilmasi) [Claude]
1. **Asos**: Vite+TS loyiha, ESLint/Prettier, `tokens.css`, `shared/ui` (DESIGN.md komponentlari), qorong'i rejim, router + AppShell.
2. **Tanishtiruvchi sahifa**.
3. **API qatlami va kirish**: `client.ts`, refresh, auth sahifalari, himoyalangan marshrutlar.
4. **Bugun, Profil** (norma kerak) va profil to'ldirish.
5. **Ovqat qo'shish oqimi** (eng murakkab qism).
6. **Tarix/Hafta va Vazn**.
7. **Admin**.
8. **Sayqal**: bo'sh holatlar, xato matnlari, kirish imkoniyati, telefon/planshet/kompyuter tekshiruvi.
Har qavat oxirida brauzerda ko'rish va `tsc/eslint/build`.

## 7. Cheklovlar
- Backend lokal `http://localhost:8080` da, ishga tushirish uchun `.env` da `WEB_JWT_SECRET` va `WEB_ALLOWED_ORIGINS` kerak (egasi o'zi).
- Admin ro'yxatda qidiruv/rol filtri yo'q (backend'da keyinga qoldirilgan).
- Node 26 / npm 11 mavjud.

## 8. Builder'ga qoldirilgan
Aniq paket versiyalari, ESLint qoidalari to'plami, skeleton va animatsiya tafsilotlari, jadval komponentining ichki tuzilishi, `demo/` dagi CSS'ni tokenlarga ko'chirish.

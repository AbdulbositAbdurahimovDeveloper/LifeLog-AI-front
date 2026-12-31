# LifeLogAI frontend — loyiha qoidalari

## QAT'IY QOIDA: boshqa papkalarga ruxsatsiz kirilmaydi
Ish joyi faqat shu loyiha papkasi (`LifeLogAi-front`). Undan tashqaridagi har qanday papka (backend, boshqa loyihalar, uy papkasi va h.k.) uchun:
- Ruxsatsiz **hech narsa qilinmaydi**: o'zgartirish ham, o'qish ham, ro'yxatini ko'rish (`ls`, `find`, `grep`) ham.
- Avval foydalanuvchiga ayting: **qaysi papkaga** kirmoqchisiz va u yerda **nima qilmoqchisiz**. So'ng javobini kuting.
- Foydalanuvchi aniq tasdiqlamaguncha papka ochilmaydi. Javob bo'lmasa, bu "yo'q" degani.
- Ruxsat faqat aytilgan papka va aytilgan ish uchun; boshqa papka yoki boshqa ish uchun qaytadan so'raladi.
- Bu qoida subagentlar va boshqa sessiyalarga ham tegishli.

Bu fayl Claude Code va boshqa agentlar uchun majburiy qoidalar. Quyidagi **Release qoidasi** da yozilmagan narsani o'zboshimchalik bilan qilmang. Shubha bo'lsa foydalanuvchidan so'rang.

## Release qoidasi (yangi versiya chiqarish)

Release `main` ga merge bo'lganda [release.yml](.github/workflows/release.yml) o'zi ishlaydi: versiyani hisoblaydi, Docker image yig'adi, serverga deploy qiladi, so'ng `vX.Y.Z` tag va GitHub Release yaratadi. **Tag'ni qo'lda qo'ymang, workflow'ni qayta (re-run) ishga tushirmang.**

### 1. Branch tuzilmasi
- `main` — prod. Unga faqat `dev` dan PR orqali kiriladi.
- `dev` — yig'uvchi branch. Unga faqat feature branch'dan PR orqali kiriladi.
- Feature branch har doim **yangilangan `origin/dev` dan** ochiladi: `git fetch origin && git checkout -b <tur>/<nom> origin/dev`.
- Nomlash: `feat/…`, `fix/…`, `refactor/…`, `docs/…`, `ci/…`.
- `dev` va `main` ga **to'g'ridan-to'g'ri push qilinmaydi** (repo qoidasi rad etadi). Rad etilsa, qoidani chetlab o'tishga urinmang.
- Birlashtirilgan (merge bo'lgan) PR branch'iga yana commit qo'shmang: yangi branch oching.

### 2. Tartib (har safar shu ketma-ketlik)
1. **O'z branchida** ishlang va commit qiling.
2. Commit'dan oldin: `npm run lint` va `npm run build` toza o'tishi shart.
3. Branch'ni push qiling, **`dev` ga PR** oching (`gh pr create --base dev`).
4. CI tekshiruvi `Lint, typecheck and build` **o'tguncha kuting**, so'ng `gh pr merge <N> --merge`.
5. **`dev` → `main` PR** oching, sarlavhasini versiya turiga qarab yozing (pastga qarang).
6. CI o'tgach merge qiling (3-bandda ko'rsatilgandek `--subject`/`--body` bilan).
7. `Release & Deploy` tugashini kuting va natijani tekshiring (4-band).

### 3. Versiya turi (SemVer) — kim hal qiladi
Versiyani workflow **oxirgi `v*` tag'dan** hisoblaydi, merge xabaridagi belgiga qarab:

| Merge xabarida | Natija (oxirgi tag `v1.1.1` bo'lsa) | Qachon |
|---|---|---|
| belgi yo'q | `v1.1.2` (patch) | xato tuzatish, kichik UI/matn o'zgarishi, docs |
| `[minor]` | `v1.2.0` | yangi imkoniyat, orqaga mos |
| `[major]` | `v2.0.0` | mos kelmaydigan o'zgarish |

- Tur **foydalanuvchi aytgan** bo'lsa, shuni qo'llang. Aytmagan bo'lsa, yuqoridagi jadvaldan tanlab, merge'dan **oldin** foydalanuvchiga ayting va tasdiq oling.
- Belgi `main` ga tushadigan **merge commit xabarida** bo'lishi kerak. `gh pr merge` da `--subject` va `--body` ni aniq bering va belgini (kerak bo'lsa) ikkalasiga yozing. PR sarlavhasidagi belgi merge xabariga o'tadi deb taxmin qilmang.
- `[minor]`/`[major]` ni PR sarlavhasi yoki tavsifiga tasodifan yozib yubormang (`dev` → `main` bo'lmagan PR'larda ham).

### 4. Release'dan keyin tekshirish (majburiy)
1. `gh run view <id>` — `Release & Deploy` `completed success`.
2. `git fetch --tags && git tag | tail -3` — kutilgan versiya paydo bo'ldi.
3. Jonli sayt: `https://lifelogai.abdulbosit.uz` bundle'ida o'zgarish borligini tekshiring (masalan, `curl` bilan `assets/index-*.js` ichidan izlang).
4. Natijani foydalanuvchiga ochiq ayting. Tekshirilmagan narsani "tayyor" demang.

### 5. Hech qachon qilmang
- `gh pr merge --admin` yoki branch qoidalarini o'chirish/aylanib o'tish.
- Tag'ni qo'lda yaratish yoki o'chirish; eski workflow run'ni re-run qilish (versiya `[minor]` tufayli sakrab ketadi).
- `main` yoki `dev` ni force-push qilish.
- `.env` ni commit qilish (u `.gitignore` da, faqat lokal).
- Foydalanuvchi so'ramagan release: `main` ga merge = darhol prod deploy. Har release'ga foydalanuvchining aniq roziligi kerak ("chiqar", "release qil" va shunga o'xshash).
- Buyruqlarni `… | tail` bilan zanjirlab, `&&` ga tayanish: pipe xatoni yashiradi va keyingi qadam baribir ishlab ketadi. Muhim qadamlarda natijani alohida tekshiring.

### 6. Prod build o'zgaruvchilari
`VITE_*` qiymatlari **build paytida** bundle'ga yoziladi. Ular GitHub → Settings → Secrets and variables → Actions → **Variables** da turadi:
- `VITE_GOOGLE_CLIENT_ID`
- `VITE_TELEGRAM_BOT`
- `VITE_FIREBASE_API_KEY`

(`VITE_API_URL` workflow ichida belgilangan.) Qiymat o'zgarsa yoki yangi `VITE_*` qo'shilsa: variable'ni yangilang, [Dockerfile](Dockerfile) `ARG` va [release.yml](.github/workflows/release.yml) `build-args` ga qo'shing, so'ng **yangi release** chiqaring (patch). Variable'siz build tugmalarsiz chiqadi.

### 7. Asboblar
- `gh` o'rnatilgan: `~/.local/bin/gh` (`export PATH=$HOME/.local/bin:$PATH`). Kirilgan akkaunt: `AbdulbositAbdurahimovDeveloper`.
- Repo'da auto-merge o'chirilgan.

## Tashqi sozlamalar (kod emas, foydalanuvchi qiladi)
- Google Cloud → OAuth Client → **Authorized JavaScript origins**: `https://lifelogai.abdulbosit.uz`, `http://localhost:5173`.
- BotFather: `/setdomain` → `lifelogai.abdulbosit.uz`; Mini App/Menu Button URL → `https://lifelogai.abdulbosit.uz`.
- Backend: `GOOGLE_CLIENT_ID`, `TELEGRAM_BOT_TOKEN` (ayni bot tokeni).

## Kod qoidalari (qisqa)
- Sahifa manzillari **inglizcha** (`/login`, `/today`, `/history`, `/weight`, `/profile`, `/profile/security`, `/notifications`, `/admin/users|stats|ai|notifications|journal`). Eski o'zbekcha manzillar `router.tsx` dagi `LEGACY_PATHS` orqali yo'naltiriladi; yangi manzil ham inglizcha bo'lsin.
- Interfeys matnlari o'zbekcha.
- Testlar yo'q; tekshiruv: `npm run lint`, `npm run build`.

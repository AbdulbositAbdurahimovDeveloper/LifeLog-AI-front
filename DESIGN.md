---
version: alpha
name: LifeLogAI-klinika-apple
description: Apple «Liquid Glass» uslubidagi, telefon birinchi (mobile-first) kaloriya ilovasi, kompyuterda ham to'liq ishlaydi. Muz-oq fon ustida yarim shaffof, xiralashtiruvchi shisha yuzalar (kartochka, tab bar, sheet), dengiz-ko'k matn, bitta yalpiz urg'u rangi. Yumaloq tugmalar, 18px kartochkalar, sarlavhalarda manfiy harf oralig'i.

colors:
  light:
    bg: "#F5FAFB"          # 60% — sahifa foni (muz oq)
    card: "#FFFFFF"        # kartochka, sheet
    ink: "#0B4F5C"         # 30% — matn, sarlavha (dengiz ko'ki)
    ink-muted: "rgba(11,79,92,.58)"   # ikkinchi darajali matn
    hairline: "rgba(11,79,92,.12)"    # ajratuvchi chiziq
    tile: "#E9F0F2"        # chip, kichik panel (ink 6% + bg)
    accent: "#2EE6A6"      # 10% — FAQAT asosiy tugma, halqa, tanlangan chip (yalpiz)
    on-accent: "#0B4F5C"   # accent ustidagi matn (oq emas: kontrast)
    link: "#0B7A8C"        # matnli havola, faol tab
    danger: "#D7263D"      # o'chirish, xato
    on-danger: "#FFFFFF"
  dark:
    bg: "#071E24"
    card: "#0E2E36"
    ink: "#F2F7F8"
    ink-muted: "rgba(242,247,248,.60)"
    hairline: "rgba(255,255,255,.14)"
    tile: "#14333B"
    accent: "#2EE6A6"
    on-accent: "#0B4F5C"
    link: "#2EE6A6"
    danger: "#FF6B7A"
    on-danger: "#1A0710"

  glass:
    # Yuzalar yarim shaffof: orqadagi fon atmosferasi (orb) xiralashib ko'rinadi.
    blur: "blur(24px) saturate(180%)"
    light: { card: "rgb(255 255 255 / .58)", bar: "rgb(255 255 255 / .5)", strong: "rgb(255 255 255 / .8)", active: "rgb(255 255 255 / .8)", border: "rgb(255 255 255 / .75)", tile: "rgb(11 79 92 / .07)", shadow: "inset 0 1px 0 rgb(255 255 255 / .9), 0 8px 32px rgb(11 79 92 / .12)" }
    dark:  { card: "rgb(20 60 70 / .45)", bar: "rgb(14 46 54 / .5)", strong: "rgb(10 38 46 / .82)", active: "rgb(255 255 255 / .14)", border: "rgb(255 255 255 / .16)", tile: "rgb(255 255 255 / .08)", shadow: "inset 0 1px 0 rgb(255 255 255 / .2), 0 8px 32px rgb(0 0 0 / .38)" }
    accent-glow: "inset 0 1px 0 rgb(255 255 255 / .55), 0 4px 18px rgb(46 230 166 / .4)"
    background-orbs: "body::before: 3 ta radial yorug'lik, faqat palitra ranglari (yalpiz, dengiz ko'ki). Och: .34/.22/.12, qorong'i: .2/.35/.08 shaffoflik."

typography:
  # Hamma qurilmada bir xil ko'rinish uchun Inter (@fontsource-variable/inter). SF Pro Apple'ning yopiq shrifti: uni ishlatmaymiz.
  font-family: "'Inter Variable', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
  font-mono: "ui-monospace, 'SF Mono', Menlo, monospace"
  numerals: "font-variant-numeric: tabular-nums — barcha kaloriya, gramm, vazn raqamlarida"
  scale:
    hero:        { size: "clamp(40px, 10vw, 64px)", weight: 600, lineHeight: 1.07, letterSpacing: "-0.03em" }   # faqat tanishtiruvchi sahifa
    large-title: { size: 34px, weight: 700, lineHeight: 1.12, letterSpacing: "-0.02em" }                         # ekran sarlavhasi ("Bugun")
    title:       { size: 28px, weight: 600, lineHeight: 1.14, letterSpacing: "-0.015em" }                         # bo'lim sarlavhasi
    number-xl:   { size: 40px, weight: 600, lineHeight: 1.0,  letterSpacing: "-0.5px" }                        # halqadagi kaloriya
    tagline:     { size: 21px, weight: 600, lineHeight: 1.19, letterSpacing: "-0.01em" }                       # kartochka sarlavhasi, eyebrow
    lead:        { size: "clamp(19px, 4.6vw, 24px)", weight: 400, lineHeight: 1.35, letterSpacing: 0 }          # tanishtiruvchi matn
    headline:    { size: 17px, weight: 600, lineHeight: 1.24, letterSpacing: "0" }
    body:        { size: 17px, weight: 400, lineHeight: 1.47, letterSpacing: "0" }                       # asosiy matn
    subhead:     { size: 15px, weight: 400, lineHeight: 1.33, letterSpacing: "0" }                       # kartochka ichidagi izoh
    caption:     { size: 14px, weight: 400, lineHeight: 1.43, letterSpacing: "0" }                      # chip, kichik tugma
    footnote:    { size: 12px, weight: 400, lineHeight: 1.3,  letterSpacing: "0" }                       # tab yozuvi, mayda matn
  rule: "Vazn: 400 (matn), 500 (tab yozuvi), 600 (sarlavha), 700 (large-title va landing sarlavhasi). Boshqa vazn yo'q."

rounded:
  xs: 5px
  sm: 8px
  md: 11px      # makro katakchalari, kichik panel
  lg: 18px      # kartochka
  xl: 22px      # sheet yuqori burchaklari
  phone: 44px   # faqat tanishtiruvchi sahifadagi telefon maketi
  pill: 9999px  # tugma, chip, input

spacing: { xxs: 4px, xs: 8px, sm: 12px, md: 17px, lg: 24px, xl: 32px, xxl: 48px, section: 72px }
layout:
  mobile-gutter: 16px          # telefonda yon bo'shliq
  content-max: 980px           # tanishtiruvchi sahifa; kompyuterda Bugun, Tarix, Profil ham shu kenglikda
  app-max: 640px               # Vazn va boshqa tor sahifalar
  admin-max: 1080px            # admin jadvallari
  tap-target-min: 44px         # har bir bosiladigan element
  safe-area: "env(safe-area-inset-*) — tab bar va sheet pastida"

components:
  button-primary:    { bg: accent, text: on-accent, weight: 600, radius: pill, padding: "11px 22px", shadow: glass.accent-glow, press: "scale(.97)" }
  button-secondary:  { bg: glass.tile, blur: glass.blur, border: glass.border, text: ink, radius: pill, padding: "11px 22px" }
  button-text:       { bg: transparent, text: link, hover: underline }
  button-danger:     { bg: transparent, text: danger, radius: pill }
  button-small:      { padding: "7px 15px", font: caption }
  chip:              { bg: glass.tile, blur: glass.blur, border: glass.border, text: ink, radius: pill, padding: "7px 16px", font: caption }
  chip-selected:     { bg: accent, text: on-accent, weight: 600, shadow: glass.accent-glow }
  card:              { bg: glass.card, blur: glass.blur, border: "1px glass.border", shadow: glass.shadow, radius: lg, padding: "16px" }
  panel:             { bg: tile, radius: md, padding: "8px 4px" }        # makro katakchasi
  input:             { bg: tile, text: ink, radius: pill, height: 44px, padding: "0 18px", focus: "2px accent halqa" }
  nav-top:           { bg: glass.bar, blur: glass.blur, height: 52px, border-bottom: glass.border }   # tanishtiruvchi sahifa
  tab-bar:           { shape: "suzuvchi kapsula (pill)", bg: glass.bar, blur: glass.blur, border: glass.border, shadow: glass.shadow, position: "telefon: pastda, 12px chetdan; ≥900px: tepada markazda", items: "Foydalanuvchi paneli: Bugun · Tarix · [+] · Vazn · Profil. Admin paneli: Odamlar · Statistika · AI model · Profil. Profil ikkalasida eng o'ngda", active: "glass.active kapsula + link + 600", label: footnote }
  sheet:             { bg: glass.strong, blur: glass.blur, border: glass.border, shadow: glass.shadow, radius: "xl xl 0 0", grabber: "38x5 hairline", appear: "pastdan, 300ms", scrim: "qora 25% + blur(6px)" }
  ring:              { stroke: 14px, track: hairline, progress: accent, linecap: round, start: "tepadan, soat yo'nalishi" }
  list-row:          { bg: card, radius: lg, padding: "13px 15px", title: headline, sub: subhead muted, trailing: "raqam 600" }

motion:
  duration: { press: 150ms, sheet: 300ms, theme: 300ms, ring: 600ms }
  easing: "cubic-bezier(.2,.8,.2,1)"
  reduce-motion: "prefers-reduced-motion bo'lsa animatsiya o'chadi (halqa darrov to'ladi)"

theme: "prefers-color-scheme bo'yicha avtomatik; foydalanuvchi qo'lda almashtirsa localStorage'da saqlanadi. Qorong'i rejim — dark palitra, soya yo'q."
---

# LifeLogAI — dizayn qoidalari (Apple uslubi, «Klinika» ranglari)

Bu fayl loyihadagi barcha ekranlar uchun yagona manba. Yangi komponent yozishdan oldin shu yerni o'qing; rang, shrift, radius va bo'shliq qiymatlari faqat `src/styles/tokens.css` orqali olinadi (qattiq yozilmaydi).

## 1. Bosh g'oya
Interfeys "orqada turadi", raqamlar gapiradi. Kunlik kaloriya — ekranning eng katta elementi. Ko'p bo'sh joy, shaffof «suyuq shisha» yuzalar, bitta yorqin rang. Uslub Apple'ning Liquid Glass dizayn tilidan ilhomlangan; Apple nomi, logotipi, rasmlari ishlatilmaydi.

## 1a. Liquid Glass qoidalari
- **Shisha** — kartochka, ro'yxat qatori, tab bar, sheet, nav, jadval: yarim shaffof fon + `blur(24px) saturate(180%)` + 1px yorug' chegara + yuqorida ichki yorug' chiziq (specular) + yumshoq diffuz soya (`glass.shadow`). Uchta daraja: `card` (oddiy), `bar` (nav, tab bar), `strong` (sheet: o'qish uchun zichroq).
- **Fon atmosferasi** — `body::before` da 3 ta yumshoq radial yorug'lik (yalpiz, dengiz ko'ki). Bu shisha orqasida xiralashib «suyuqlik» hissini beradi. Boshqa joyda gradient yo'q.
- **Soya** — faqat shisha yuzalarda va asosiy tugma nurida (`accent-glow`). Rangli soya va oddiy qora soya yo'q.
- **Shisha ustida matn** — `ink` (och rejimda to'q ko'k, qorong'i rejimda oq) 4.5:1 kontrast saqlanadi; orb shaffofligini oshirib yubormang.
- **Ichma-ich shisha** — shisha ichidagi kichik elementlar (chip, input, makro katak) `glass.tile` ishlatadi, yana blur qo'shmaydi (faqat chip/ikkinchi tugma).
- **Kompyuter** — tab bar tepada markazda suzadi; Bugun/Tarix ikki ustun (chapda halqa, o'ngda ro'yxat), Profil ikki ustun, Admin jadval. Telefonda hammasi bir ustun.
- **Qo'llab-quvvatlash** — `backdrop-filter` bo'lmagan brauzerda yuzalar baribir yarim shaffof fon bilan o'qiladi.

## 2. Ranglar (60 / 30 / 10)
- **60% fon** `bg` — sahifa. **30% matn va kartochka** — `ink` matn, `card` yuzalar. **10% urg'u** — `accent` faqat shu joylarda: asosiy tugma, kaloriya halqasi, tanlangan chip.
- `accent` hech qachon matn rangi emas (oq fonda o'qilmaydi). Uning ustidagi yozuv doim `on-accent`.
- Faol havola va tab — `link` (qorong'i rejimda `accent`).
- Xato va o'chirish — faqat `danger`. Boshqa rang ishlatilmaydi: makrolar (oqsil/yog'/uglevod) rangsiz, yozuv bilan ajratiladi.
- Kontrast: matn va fon kamida 4.5:1 (katta matn 3:1).

## 3. Shriftlar
Apple qurilmalarida tizim shrifti SF Pro (`-apple-system`), qolgan qurilmalarda o'zimiz yuklaydigan Inter Variable — shunda hamma joyda bir xil ko'rinadi. Shkala yuqoridagi `typography.scale`. Qoidalar: sarlavhalarda manfiy yoki nol harf oralig'i; raqamlar `tabular-nums`; faqat 300/400/600 (large-title uchun 700); butun matn o'zbek lotin, o', g', sh, ch belgilari to'g'ri (`oʻ`, `gʻ` o'rniga oddiy `'` ishlatamiz, loyihada bir xil).

## 4. Bo'shliq va shakl
8px asos qadam. Telefonda yon bo'shliq 16px, kartochkalar orasi 8–12px, bo'limlar orasi 24px (tanishtiruvchi sahifada 72px). Kartochka radiusi 18, tugma va chip — to'liq yumaloq. Yuzalar shisha qoidalariga (1a) ko'ra ajraladi.

## 5. Ekran naqshlari
- **Tab bar** pastda suzuvchi shisha kapsula (telefon), kompyuterda (≥ 900px) tepada markazda. Foydalanuvchi panelida o'rtada yalpiz doira «+» (ovqat qo'shish, har sahifadan ochiladi, kapsuladan biroz ko'tarilgan). Admin «Admin»/«Asosiy» tugmalarisiz: **Profil tugmasini ikki marta bosish** (400 ms ichida) yoki **Profil → Panel** bo'limi panelni almashtiradi, menyu shunga qarab o'zgaradi (bitta bosish oddiy Profilga olib boradi) (admin panelida «+» yo'q, Profil eng o'ngda).
- **Katta sarlavha** ekran tepasida; skroll qilinganda nav panelida kichik sarlavhaga aylanadi.
- **Sheet** (pastdan chiqadigan oyna): ovqat qo'shish, tahrirlash, filtrlar. Kompyuterda markazdagi dialogga aylanadi.
- **Ro'yxat qatori**: chapda sarlavha + izoh, o'ngda raqam. Bosiladigan qatorda o'ng tomonda `›`.
- **Bo'sh holat**: bitta qisqa gap + bitta tugma. **Yuklanish**: kartochka shaklidagi skeleton, aylanuvchi doira emas.
- **Profil**: eng tepada foydalanuvchi kartasi (avatar, ism, email, tarif, yosh/bo'y/vazn, maqsad va norma); o'ng tepadagi qalam tugmasi ma'lumotlarni tahrirlash oynasini (sheet) ochadi. Pastda norma, eslatma, AI limiti, sozlamalar. Parol, Telegram ulash va «hamma qurilmadan chiqish» alohida **Xavfsizlik** sahifasida (`/profil/xavfsizlik`). Hamma ekranda bir ustun.
- **Vaqt tanlash**: brauzerning o'z g'ildiragi ishlatilmaydi; `TimeField` (soat/daqiqa tepa-past tugmalari, daqiqa 5 qadam). **Rasm**: tanlangach katta preview (4:3) va ✕ tugmasi; 2+ rasm bo'lsa yonga suriladigan karusel; **Sheet**: iOS klaviaturasi chiqsa `visualViewport` bo'yicha uning ustida turadi.
- **Ovqat turini o'zgartirish**: saqlangan ovqat ustiga bosilsa, oynada tur (Nonushta/Tushlik/Kechki ovqat/Gazak) chiplari chiqadi; tanlansa darhol saqlanadi.
- **Saqlangan ovqatni tahrirlash**: oynada har bir taomning nomi va grammi o'zgartiriladi, 🗑 bilan o'chiriladi, «Taom qo'shish» bilan yangisi qo'shiladi; jami va kun halqasi darhol yangilanadi.
- **Admin**: telefonda ro'yxat qatorlari, ≥ 900px da jadval.

## 6. Matn ohangi
O'zbek lotin, qisqa, do'stona, "siz" bilan. Tugma — fe'l ("Boshlash", "Yedim", "To'g'rilash"). Xato matni nima bo'lganini va nima qilish kerakligini aytadi; backend `code` → o'zbekcha matn jadvali `src/shared/api/errors.ts` da.

## 7. Qilish kerak / qilmaslik kerak
**Qilish kerak**
- Har ekranda bitta asosiy tugma (accent).
- Tokenlardan foydalanish; ikkala rejimni tekshirish.
- Bosiladigan joy ≥ 44px; fokus ko'rinadigan (2px accent halqa).
- `prefers-reduced-motion` ga rioya.
- Raqamlarni katta va tabular qilish.

**Qilmaslik kerak**
- Ikkinchi yorqin rang qo'shish; fon orb'laridan boshqa gradient; rangli soya; neon.
- `accent` ni matn yoki ikkinchi darajali tugmada ishlatish.
- Qattiq yozilgan `#hex` yoki `px` komponent ichida.
- Shisha bo'lmagan (zich, shaffofsiz) kartochka qo'yish yoki blur'siz shaffof yuza yasash.
- Orb'larga palitradan tashqari rang qo'shish.
- Shisha ustiga shisha qatlami qo'yib, blur'ni ko'paytirish (matn xiralashadi).
- Ikkita bir xil darajali asosiy tugmani yonma-yon qo'yish.
- Apple nomi, logotipi yoki rasmlarini ishlatish.

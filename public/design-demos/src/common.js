/* Created by: Abdulbosit */
const $ = (q, r = document) => r.querySelector(q)
const nf = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 })
const df = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 })
const kc = (n) => nf.format(Math.round(n))
const gr = (n) => df.format(n) + ' g'
const kg = (n) => df.format(n) + ' kg'
const MONTHS = [
  'yanvar',
  'fevral',
  'mart',
  'aprel',
  'may',
  'iyun',
  'iyul',
  'avgust',
  'sentabr',
  'oktabr',
  'noyabr',
  'dekabr',
]
const WD = ['Yak', 'Du', 'Se', 'Chor', 'Pay', 'Ju', 'Sha']
const dt = (iso) => {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}
const isoOf = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const shift = (iso, n) => {
  const d = dt(iso)
  d.setDate(d.getDate() + n)
  return isoOf(d)
}
const fdate = (iso) => {
  const d = dt(iso)
  return `${d.getDate()} ${MONTHS[d.getMonth()]}, ${WD[d.getDay()]}`
}
const esc = (s) =>
  String(s).replace(
    /[&<>"]/g,
    (x) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[x],
  )
/* Ma'lumotlar haqiqiy bugungi kunga bog'lanadi: o'tgan oyning boshidan bugungacha */
const TODAY = isoOf(new Date()),
  MONTH = (iso) => iso.slice(0, 7) + '-01',
  FIRST = MONTH(shift(MONTH(TODAY), -1))
let TARGET = 2100
const USER = {
  name: 'Aziz',
  email: 'aziz@example.com',
  plan: 'FREE',
  age: 27,
  height: 178,
  used: 18400,
  limit: 50000,
  reminder: '20:30',
  goal: 'lose',
  manual: false,
}
const TYPES = { B: 'Nonushta', L: 'Tushlik', D: 'Kechki ovqat', S: 'Gazak' }

/* nomi, 100 g uchun: kcal, oqsil, yog', uglevod */
const F = {
  tuxum: ['Qovurilgan tuxum', 196, 13.6, 14.8, 0.8],
  non: ['Non', 264, 9, 1.2, 52],
  choy: ['Shirin choy', 20, 0, 0, 5],
  suli: ["Suli bo'tqasi", 88, 3, 1.8, 15],
  banan: ['Banan', 89, 1.1, 0.3, 23],
  tvorog: ['Tvorog', 121, 17, 5, 3],
  asal: ['Asal', 304, 0.3, 0, 82],
  osh: ['Osh', 200, 7, 9, 23.5],
  achichuk: ['Achichuk', 33, 1, 0.2, 4.5],
  lagmon: ["Lag'mon", 110, 6, 4, 13],
  shorva: ["Sho'rva", 62, 4.5, 3, 4.5],
  somsa: ['Somsa', 290, 9, 17, 25],
  tovuq: ["Tovuq ko'kragi", 165, 31, 3.6, 0],
  grechka: ['Grechka', 110, 4, 1, 21],
  baliq: ['Qovurilgan baliq', 190, 20, 11, 4],
  salat: ['Sabzavot salati', 55, 1.2, 3.5, 5],
  manti: ['Manti', 210, 10, 10, 20],
  dimlama: ['Dimlama', 95, 6, 5, 7],
  olma: ['Olma', 52, 0.3, 0.2, 14],
  yongoq: ["Yong'oq", 654, 15, 65, 14],
}
const M = {
  b1: [
    'B',
    '08:20',
    [
      ['tuxum', 110],
      ['non', 60],
      ['choy', 230],
    ],
  ],
  b2: [
    'B',
    '08:05',
    [
      ['suli', 250],
      ['banan', 120],
    ],
  ],
  b3: [
    'B',
    '08:40',
    [
      ['tvorog', 200],
      ['asal', 20],
      ['non', 40],
    ],
  ],
  l1: [
    'L',
    '13:10',
    [
      ['osh', 350],
      ['achichuk', 150],
    ],
    'osh',
  ],
  l2: ['L', '13:25', [['lagmon', 450]], 'lagmon'],
  l3: [
    'L',
    '12:50',
    [
      ['shorva', 400],
      ['non', 80],
    ],
  ],
  l4: [
    'L',
    '13:05',
    [
      ['somsa', 240],
      ['choy', 230],
    ],
    'somsa',
  ],
  d1: [
    'D',
    '19:30',
    [
      ['tovuq', 180],
      ['grechka', 220],
    ],
    'tovuq',
  ],
  d2: [
    'D',
    '19:15',
    [
      ['baliq', 200],
      ['salat', 200],
    ],
    'baliq',
  ],
  d3: ['D', '20:00', [['manti', 300]], 'manti'],
  d4: [
    'D',
    '19:40',
    [
      ['dimlama', 420],
      ['non', 50],
    ],
  ],
  s1: [
    'S',
    '16:40',
    [
      ['olma', 180],
      ['yongoq', 20],
    ],
  ],
  s2: [
    'S',
    '17:10',
    [
      ['banan', 120],
      ['choy', 230],
    ],
  ],
}
const PLAN = [
  'b1 l1 d2',
  'b2 l2 d1 s1',
  'b3 l3 d4 s2',
  'b1 l4 d3',
  '',
  'b2 l1 d4',
  'b1 l3 d1 s1',
  'b3 l2 d3',
  'b2 l1 d2 s2',
  'b1 l3 d4',
  'b3 l4 d1 s1',
  'b1 l1 d3 s1 s2',
  'b2 l2',
  'b3 l1 d1',
  'b1 l3 d2 s2',
  'b2 l2 d4 s1',
  'b3 l1 d3',
  'b1 l4 d2 s1',
  'b2 l3 d3',
  '',
  'b1 l1 d4',
  'b2 l2 d1',
  'b3 l3 d3 s1',
  'b1 l1 d1',
  'b2 l4 d2',
  'b3 l2 d4 s2',
  'b1 l1 d3 s2',
  'b2 l3 d1 s1',
  'b3 l2 d2',
  'b1 l1 s1',
]
let uid = 1
const DAYS = {}
for (
  let iso = TODAY, i = PLAN.length - 1;
  iso >= FIRST;
  iso = shift(iso, -1), i = (i || PLAN.length) - 1
) {
  DAYS[iso] = PLAN[i]
    .split(' ')
    .filter(Boolean)
    .map((k) => {
      const [type, time, items, photo] = M[k]
      return { id: uid++, type, time, photo, items: items.map(([f, g]) => ({ f, g })) }
    })
}
const sum = (items) =>
  items.reduce(
    (a, { f, g }) => {
      const x = F[f]
      a.kcal += (x[1] * g) / 100
      a.p += (x[2] * g) / 100
      a.fat += (x[3] * g) / 100
      a.c += (x[4] * g) / 100
      return a
    },
    { kcal: 0, p: 0, fat: 0, c: 0 },
  )
const rawTitle = (m) =>
  m.items.map(({ f }, i) => (i ? F[f][0].toLowerCase() : F[f][0])).join(', ') || TYPES[m.type]
const mealTitle = (m) => esc(rawTitle(m))
const day = (iso) => {
  const meals = DAYS[iso] ?? []
  return { iso, meals, t: sum(meals.flatMap((m) => m.items)) }
}
const monthCells = (mon) => {
  const off = (dt(mon).getDay() + 6) % 7,
    n = new Date(+mon.slice(0, 4), +mon.slice(5, 7), 0).getDate()
  return Array.from({ length: Math.ceil((off + n) / 7) * 7 }, (_, i) => shift(mon, i - off))
}
const monthName = (iso) => {
  const m = MONTHS[dt(iso).getMonth()]
  return m[0].toUpperCase() + m.slice(1)
}
const last7 = (end) => Array.from({ length: 7 }, (_, i) => day(shift(end, i - 6)))
const WEIGHT = [
  [58, 84.6],
  [51, 84.1],
  [44, 84.3],
  [37, 83.6],
  [30, 83.2],
  [25, 83.4],
  [20, 82.9],
  [15, 82.5],
  [10, 82.7],
  [5, 82.1],
  [1, 81.8],
].map(([ago, v]) => ({ date: shift(TODAY, -ago), kg: v }))

const icon = (n, size = 20) =>
  `<svg class="i" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]}</svg>`
const ring = (v, max, size, sw, inner = '') => {
  const r = (size - sw) / 2,
    c = 2 * Math.PI * r,
    k = Math.min(v / max, 1)
  return `<div class="ring" style="width:${size}px;height:${size}px"><svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="rt" stroke-width="${sw}"/>${v > 0 ? `<circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="rb ${v > max ? 'over' : ''}" stroke-width="${sw}" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - k)}"/>` : ''}</svg><div class="rc">${inner}</div></div>`
}
/* Ilova belgilari: ichida jonli mazmun (halqa, bugungi sana) */
const appIcon = (k, size = 40) => {
  const d = dt(TODAY)
  const body = {
    today: `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="11" fill="none" stroke="currentColor" stroke-opacity=".22" stroke-width="5"/><circle cx="20" cy="20" r="11" fill="none" stroke="#2ee6a6" stroke-width="5" stroke-linecap="round" stroke-dasharray="${69.1 * Math.min(day(TODAY).t.kcal / TARGET, 1)} 70" transform="rotate(-90 20 20)"/></svg>`,
    history: `<svg viewBox="0 0 40 40"><text x="20" y="13" text-anchor="middle" font-size="7.5" font-weight="600" fill="#2ee6a6">${WD[d.getDay()]}</text><text x="20" y="32" text-anchor="middle" font-size="19" font-weight="500" fill="currentColor">${d.getDate()}</text></svg>`,
    weight: `<svg viewBox="0 0 40 40"><path d="M9 25a11 11 0 0 1 22 0" fill="none" stroke="currentColor" stroke-opacity=".3" stroke-width="4" stroke-linecap="round"/><path d="M20 26l5-9" stroke="#2ee6a6" stroke-width="3.4" stroke-linecap="round"/><circle cx="20" cy="26" r="2.8" fill="currentColor"/></svg>`,
  }[k]
  const g = {
    meals: 'utensils',
    profile: 'circle-user',
    security: 'shield-check',
    android: 'smartphone',
    bell: 'bell',
    ai: 'sparkles',
    admin: 'users',
    add: 'plus',
  }[k]
  return `<span class="app ${k === 'add' ? 'app-add' : ''}" style="--z:${size}px">${body ?? icon(g, Math.round(size * 0.55))}</span>`
}
const bars = (days) => {
  const max = Math.max(TARGET, ...days.map((d) => d.t.kcal)) * 1.04
  return `<div class="bars" role="img" aria-label="Haftalik kaloriya">
    <div class="plot"><span class="tline" style="bottom:${(TARGET / max) * 100}%"><i>${kc(TARGET)}</i></span>
    ${days.map((d) => `<div class="col" title="${fdate(d.iso)}: ${kc(d.t.kcal)} kcal"><span class="bar ${d.iso === TODAY ? 'now' : ''} ${d.t.kcal > TARGET ? 'over' : ''}" style="height:${(d.t.kcal / max) * 100}%;${d.t.kcal ? '' : 'padding:0'}"><b class="num">${d.t.kcal ? kc(d.t.kcal) : ''}</b></span></div>`).join('')}</div>
    <div class="xl">${days.map((d) => `<span class="${d.iso === TODAY ? 'now' : ''}">${WD[dt(d.iso).getDay()]}</span>`).join('')}</div></div>`
}
/* Vazn grafigi: idish o'lchamiga qarab chiziladi */
const drawCharts = () =>
  document.querySelectorAll('[data-chart]').forEach((el) => {
    const W = el.clientWidth,
      H = el.clientHeight,
      full = el.dataset.chart === 'full'
    if (!W || !H) return
    const from = el.dataset.days ? shift(TODAY, -el.dataset.days) : '2000-01-01'
    const pts = WEIGHT.filter((p) => p.date >= from)
    const L = full ? 44 : 8,
      R = full ? 20 : 8,
      T = 14,
      B = full ? 30 : 10
    const ks = pts.map((p) => p.kg),
      lo = Math.floor(Math.min(...ks) - 0.2),
      hi = Math.ceil(Math.max(...ks) + 0.2)
    const t0 = +dt(pts[0].date),
      t1 = +dt(pts.at(-1).date)
    const x = (p) => L + ((+dt(p.date) - t0) / (t1 - t0 || 1)) * (W - L - R),
      y = (v) => T + ((hi - v) / (hi - lo)) * (H - T - B)
    let g = ''
    if (full) {
      for (let v = lo; v <= hi; v++)
        g += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" class="gl"/><text x="${L - 12}" y="${y(v) + 4}" text-anchor="end" class="ax">${v}</text>`
      let lx = -99
      pts.forEach((p) => {
        if (x(p) - lx > 64) {
          lx = x(p)
          g += `<text x="${Math.min(Math.max(x(p), L + 16), W - R - 16)}" y="${H - 6}" text-anchor="middle" class="ax">${p.date.slice(8)}.${p.date.slice(5, 7)}</text>`
        }
      })
    }
    el.innerHTML = `<svg width="${W}" height="${H}" role="img" aria-label="Vazn grafigi">${g}<path d="${pts.map((p, i) => (i ? 'L' : 'M') + x(p) + ',' + y(p.kg)).join(' ')}" class="ln"/>${pts.map((p, i) => `<circle cx="${x(p)}" cy="${y(p.kg)}" r="${i === pts.length - 1 ? 5.5 : 3.5}" class="${i === pts.length - 1 ? 'dl' : 'dd'}"><title>${fdate(p.date)}: ${kg(p.kg)}</title></circle>`).join('')}</svg>`
  })
new ResizeObserver(drawCharts).observe(document.documentElement)

const ADD_ITEMS = [
  ['camera', 'Kamera', 'camera'],
  ['image', 'Galereya', 'gallery'],
  ['wand-sparkles', 'Matn bilan yozish', 'text'],
]
const APPS = [
  ['today', 'Bugun', '#today'],
  ['history', 'Tarix', '#history'],
  ['weight', 'Vazn', '#weight'],
  ['add', "Qo'shish", '!add'],
  ['profile', 'Profil', '#profile'],
  ['security', 'Xavfsizlik', '!security'],
  ['android', 'Android', '!android'],
]
const topbar = (
  section,
) => `<header class="top"><a class="brand" href="#home" aria-label="LifeLogAI bosh sahifa"><svg width="24" height="24" viewBox="0 0 512 512" aria-hidden="true"><circle cx="256" cy="256" r="176" fill="none" stroke="#2ee6a6" stroke-width="64" stroke-linecap="round" stroke-dasharray="830 276" transform="rotate(-90 256 256)"/><circle cx="256" cy="256" r="48" fill="#2ee6a6"/></svg>LifeLogAI${section ? ` <span>${section}</span>` : ''}</a>
  <div class="tools">
    <button class="tb" data-menu="add" aria-label="Ovqat qo'shish" aria-expanded="false">${icon('plus', 20)}</button>
    <button class="tb" data-menu="apps" aria-label="Bo'limlar" aria-expanded="false">${icon('grip', 20)}</button>
    <button class="tb" data-theme-btn aria-label="Yorug' yoki qorong'i ko'rinish">${icon('moon', 19)}</button>
    <a class="ava" href="#profile" aria-label="Profil">${USER.name[0]}</a>
    <div class="menu" id="m-add" hidden><p>Ovqat qo'shish</p>${ADD_ITEMS.map(([i, t, k]) => `<button data-sim="${k}">${icon(i, 18)}${t}</button>`).join('')}</div>
    <div class="menu apps" id="m-apps" hidden>${launcher(44)}</div>
  </div></header>`
const launcher = (z) =>
  APPS.map(([k, t, h]) =>
    h[0] === '#'
      ? `<a href="${h}">${appIcon(k, z)}<span>${t}</span></a>`
      : h === '!add'
        ? `<button data-menu="add">${appIcon(k, z)}<span>${t}</span></button>`
        : `<button data-sim="${h.slice(1)}">${appIcon(k, z)}<span>${t}</span></button>`,
  ).join('')

const closeMenus = () => {
  document.querySelectorAll('.menu').forEach((m) => (m.hidden = true))
  document
    .querySelectorAll('[data-menu][aria-expanded]')
    .forEach((b) => b.setAttribute('aria-expanded', 'false'))
}
/** Menyu bosilgan tugma yonida ochiladi; tepadagi tugmalarniki CSS'dagi joyida qoladi. */
const placeMenu = (el, from) => {
  el.style.cssText = ''
  if (from.closest('.top')) return
  const r = from.getBoundingClientRect(),
    w = el.offsetWidth,
    h = el.offsetHeight,
    left = Math.max(12, Math.min(r.left, innerWidth - w - 12)),
    up = r.bottom + 6 + h > innerHeight - 12 && r.top - 6 - h > 12
  el.style.cssText = `position:fixed;right:auto;left:${left}px;top:${up ? r.top - 6 - h : r.bottom + 6}px;transform-origin:${up ? 'bottom' : 'top'} ${left < r.left ? 'right' : 'left'}`
}
let tt
const toast = (t) => {
  let el = $('.toast')
  if (!el) {
    el = document.createElement('div')
    el.className = 'toast'
    el.setAttribute('role', 'status')
    ;($('.phone') ?? document.body).append(el)
  }
  el.textContent = t
  el.classList.add('on')
  clearTimeout(tt)
  tt = setTimeout(() => el.classList.remove('on'), 2600)
}
document.addEventListener('click', (e) => {
  const m = e.target.closest('[data-menu]'),
    t = e.target.closest('[data-sim]')
  if (m) {
    const el = $('#m-' + m.dataset.menu),
      from = m.closest('.top') ? $(`.tb[data-menu=${m.dataset.menu}]`) : m,
      again = !el.hidden && el.from === from
    closeMenus()
    if (again) return
    el.from = from
    el.hidden = false
    from.setAttribute('aria-expanded', 'true')
    placeMenu(el, from)
    return
  }
  if (e.target.closest('[data-theme-btn]')) {
    const d = document.documentElement
    d.dataset.theme = d.dataset.theme === 'dark' ? 'light' : 'dark'
    return
  }
  if (!e.target.closest('.menu') || t || e.target.closest('.menu a')) closeMenus()
})
document.addEventListener('keydown', (e) => e.key === 'Escape' && closeMenus())
// Tugma siljisa, uning yonidagi menyu havoda qolmasin
const closeAnchored = () => $('.menu:not([hidden])')?.style.position === 'fixed' && closeMenus()
document.addEventListener('scroll', closeAnchored, true)
addEventListener('resize', closeAnchored)
const q = new URLSearchParams(location.search).get('theme')
document.documentElement.dataset.theme =
  q ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')

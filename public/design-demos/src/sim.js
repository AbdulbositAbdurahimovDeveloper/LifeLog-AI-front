/* Created by: Abdulbosit */
/* Simulyatsiya: kamera, galereya, matn -> "AI tahlili" -> savol -> tekshirish -> saqlash,
   vazn, profil, eslatma, chiqish. Hammasi xotirada, tarmoqqa hech narsa ketmaydi.
   Maket fayli `simHost` (oyna qayerga chiziladi) va `simRefresh()` ni beradi. */
const PHOTOS = {
  osh: [
    'Osh',
    [
      ['osh', 350],
      ['achichuk', 150],
    ],
  ],
  lagmon: ["Lag'mon", [['lagmon', 450]]],
  somsa: ['Somsa', [['somsa', 360]]],
  manti: ['Manti', [['manti', 360]]],
  tovuq: [
    'Tovuq va grechka',
    [
      ['tovuq', 180],
      ['grechka', 220],
    ],
  ],
  baliq: [
    'Baliq va salat',
    [
      ['baliq', 200],
      ['salat', 200],
    ],
  ],
}
const food = (n) => `food/${n}.jpg`
const photoHtml = (m) =>
  m.photo ? `<img class="fphoto" src="${food(m.photo)}" alt="${esc(mealTitle(m))}">` : ''
/* taom -> [odatdagi porsiya, bitta donasi, so'zlar] */
const WORDS = {
  tuxum: [110, 55, 'tuxum'],
  non: [60, 60, 'non'],
  choy: [230, 230, 'choy'],
  suli: [250, 0, "suli|bo'tqa"],
  banan: [120, 120, 'banan'],
  tvorog: [200, 0, 'tvorog'],
  asal: [20, 0, 'asal'],
  osh: [350, 0, 'osh|palov'],
  achichuk: [150, 0, 'achichuk'],
  lagmon: [450, 0, "lag'?mon"],
  shorva: [400, 0, "sho'?rva"],
  somsa: [240, 120, 'somsa'],
  tovuq: [180, 0, 'tovuq'],
  grechka: [220, 0, 'grechka'],
  baliq: [200, 0, 'baliq'],
  salat: [200, 0, 'salat'],
  manti: [300, 60, 'manti'],
  dimlama: [420, 0, 'dimlama'],
  olma: [180, 180, 'olma'],
  yongoq: [30, 5, "yong'?oq"],
}
const parse = (text) =>
  text
    .split(/,|;|\+|\n|\sva\s|\sbilan\s/i)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 8)
    .map((part) => {
      const t = part.toLowerCase().replace(/[ʻʼ‘’`]/g, "'")
      const [, n = '', unit = ''] =
        /(\d+(?:[.,]\d+)?)\s*(kg|gramm|gr|g|ta|dona)?(?![a-z'])/.exec(t) ?? []
      const amount = Number(n.replace(',', '.')),
        weighed = /^(kg|g|gr|gramm)$/.test(unit)
      let f = Object.keys(WORDS).find((k) => new RegExp(`(^|[^a-z'])(${WORDS[k][2]})`).test(t))
      if (!f) {
        /* ro'yxatda yo'q taom: o'rtacha qiymat */
        const label =
          part
            .replace(/\d+(?:[.,]\d+)?\s*(kg|gramm|gr|g|ta|dona)?(?![a-z'])/i, '')
            .trim()
            .slice(0, 60) || 'Taom'
        f = 'x' + uid++
        F[f] = [label[0].toUpperCase() + label.slice(1), 150, 6, 6, 18]
        WORDS[f] = [200, 100, '(?!)']
      }
      const [portion, piece] = WORDS[f]
      const g = weighed
        ? amount * (unit === 'kg' ? 1000 : 1)
        : amount > 0
          ? amount * (piece || portion)
          : portion
      return {
        f,
        g: Math.min(5000, Math.max(1, Math.round(g))),
        exact: amount > 0 && (weighed || piece > 0),
      }
    })

/* ---- Oyna: telefonda pastdan chiqadi, kompyuterda o'rtada ---- */
let flow = null,
  dlgKey = null,
  busyTimer
const dlg = () => $('.dlg')
const show = (kind, title, body, full = false) => {
  let el = dlg()
  if (!el) {
    el = document.createElement('div')
    el.className = 'dlg'
    el.innerHTML = `<div class="dscrim" data-x></div><div class="dbox" role="dialog" aria-modal="true" tabindex="-1"></div>`
    simHost.append(el)
    el.addEventListener('click', onClick)
    el.addEventListener('input', onInput)
    el.addEventListener('submit', onSubmit)
    el.back = document.activeElement
  }
  const box = $('.dbox', el),
    y = kind === dlgKey ? box.scrollTop : 0
  el.classList.toggle('full', full)
  dlgKey = kind
  box.setAttribute('aria-label', title)
  box.innerHTML = full
    ? body
    : `<i class="grab"></i><div class="dh"><h2>${title}</h2><button class="x" data-x aria-label="Yopish">${icon('x', 18)}</button></div>${body}`
  box.scrollTop = y
  ;($('[data-focus]', box) ?? box).focus({ preventScroll: true })
}
const hide = () => {
  clearTimeout(busyTimer)
  const el = dlg()
  if (!el) return
  flow = null
  dlgKey = null
  el.remove()
  el.back?.isConnected && el.back.focus({ preventScroll: true })
}
document.addEventListener(
  'keydown',
  (e) => {
    if (e.key === 'Escape' && dlg()) {
      e.stopImmediatePropagation()
      hide()
    }
  },
  true,
)

/* ---- Ovqat qo'shish ---- */
const openCamera = () =>
  show(
    'camera',
    'Kamera',
    `<div class="cam"><div class="live"></div><i class="corners"></i><button class="cam-close" data-x aria-label="Yopish">${icon('x', 24)}</button><div class="cam-bar"><span></span><button class="shutter" data-shoot aria-label="Suratga olish"></button><button class="cam-gallery" data-gallery aria-label="Galereya">${icon('image', 24)}</button></div></div>`,
    true,
  )
const openGallery = () =>
  show(
    'gallery',
    'Namuna rasmlar',
    `<div class="gal">${Object.entries(PHOTOS)
      .map(([k, [t]]) => `<button data-pick="${k}"><img src="${food(k)}" alt="">${t}</button>`)
      .join('')}</div>`,
  )
const EXAMPLES = ['2 ta olma va choy', '350 g osh, achichuk', "Lag'mon va non"]
const openText = (v = '') =>
  show(
    'text',
    'Nima yedingiz?',
    `<form data-form="text"><textarea class="ta" name="text" rows="3" maxlength="1000" data-focus aria-label="Nima yedingiz?" placeholder="Masalan: 2 ta olma va choy">${esc(v)}</textarea><div class="chips">${EXAMPLES.map((t) => `<button type="button" data-ex="${t}">${t}</button>`).join('')}</div><p class="err" role="alert"></p><button class="btn pri wide">Tahlil qilish</button></form>`,
  )
const analyze = (photo, text) => {
  flow = { photo, text }
  show(
    'busy',
    'Yangi ovqat',
    `${photo ? `<div class="scan"><img class="fphoto" src="${food(photo)}" alt=""><i></i></div>` : `<p class="said">${esc(text)}</p>`}<p class="wait" role="status"><i></i>AI tahlil qilyapti…</p>`,
  )
  busyTimer = setTimeout(() => {
    const items = photo ? PHOTOS[photo][1].map(([f, g]) => ({ f, g, exact: false })) : parse(text)
    const h = new Date().getHours()
    flow.meal = {
      id: uid++,
      type: h < 5 ? 'S' : h < 11 ? 'B' : h < 16 ? 'L' : h < 18 ? 'S' : 'D',
      time: `${String(h).padStart(2, '0')}:${String(new Date().getMinutes()).padStart(2, '0')}`,
      photo,
      items: items.map(({ f, g }) => ({ f, g })),
    }
    flow.ask = items.findIndex((x) => !x.exact)
    USER.used = Math.min(USER.limit, USER.used + 1850)
    flow.ask < 0 ? review() : ask()
  }, 1900)
}
const ask = () => {
  const { f, g } = flow.meal.items[flow.ask],
    st = g >= 150 ? 50 : 10
  show(
    'ask',
    F[f][0],
    `<p>Taxminan necha gramm edi?</p><div class="chips">${[...new Set([0.7, 1, 1.4].map((k) => Math.round((g * k) / st) * st))].map((v) => `<button data-ans="${v}">${v} g</button>`).join('')}</div><form data-form="grams" class="line"><input class="fld num" name="g" inputmode="numeric" placeholder="Boshqa gramm" aria-label="Boshqa gramm"><button class="btn">Yuborish</button></form><p class="err" role="alert"></p><button class="lnk" data-review>O'tkazib yuborish</button>`,
  )
}
const totals = (m) => {
  const t = sum(m.items)
  return [
    ['kcal', kc(t.kcal)],
    ['Oqsil', gr(t.p)],
    ["Yog'", gr(t.fat)],
    ['Uglevod', gr(t.c)],
  ]
    .map(([l, v]) => `<div><b>${v}</b><span>${l}</span></div>`)
    .join('')
}
/* Tahrirlash: yangi ovqat uchun ham, saqlangani uchun ham */
const editor = (m) => `${photoHtml(m)}<div class="tot num" data-tot>${totals(m)}</div>
  <div class="chips types4">${Object.entries(TYPES)
    .map(([k, v]) => `<button data-etype="${k}" aria-pressed="${m.type === k}">${v}</button>`)
    .join('')}</div>
  ${m.items.map((x, i) => `<div class="eit num"><span>${esc(F[x.f][0])}</span><span class="gw"><input class="fld num" type="number" inputmode="numeric" min="1" max="5000" value="${x.g}" data-eg="${i}" aria-label="${esc(F[x.f][0])}, gramm"><i>g</i></span><b data-ek="${i}">${kc((F[x.f][1] * x.g) / 100)}</b><button class="del" data-edel="${i}" aria-label="${esc(F[x.f][0])}ni o'chirish" ${m.items.length > 1 ? '' : 'disabled'}>${icon('trash-2', 18)}</button></div>`).join('')}
  ${addForm}`
const addForm = `<form data-form="item" class="line"><input class="fld" name="text" maxlength="200" placeholder="Yana: bir banan" aria-label="Mahsulot qo'shish"><button class="btn">Qo'shish</button></form>`
const review = () =>
  show(
    'review',
    "Tekshirib ko'ring",
    `${editor(flow.meal)}<div class="acts"><button class="btn pri wide" data-save>Yedim</button><button class="btn wide bad" data-x>Bekor qilish</button></div>`,
  )
const openMeal = (m) => {
  flow = { meal: m, saved: true }
  show(
    'meal',
    esc(mealTitle(m)),
    `<p class="muted num dsub">${TYPES[m.type]}, ${m.time}</p>${editor(m)}<div class="acts">${delBtn}</div>`,
  )
}
const redraw = () => (flow.saved ? (openMeal(flow.meal), simRefresh()) : review())
const saveMeal = () => {
  const m = flow.meal
  ;(DAYS[TODAY] ??= []).push(m)
  DAYS[TODAY].sort((a, b) => a.time.localeCompare(b.time))
  hide()
  simSaved(m)
  toast(`Qo'shildi: ${rawTitle(m)}, ${kc(sum(m.items).kcal)} kcal`)
}

/* ---- Saqlangan ovqat ustidagi amallar ---- */
const delBtn = `<button class="btn wide bad" data-sim="delmeal">Ovqatni o'chirish</button>`
const addItemDlg = () => {
  flow = { meal: simMeal(), only: true }
  show(
    'item',
    "Mahsulot qo'shish",
    addForm.replace('name="text"', 'name="text" data-focus') + `<p class="err" role="alert"></p>`,
  )
}
const removeMeal = (m) => {
  for (const d in DAYS) DAYS[d] = DAYS[d].filter((x) => x !== m)
  hide()
  simGone()
  toast("Ovqat o'chirildi")
}

/* ---- Vazn va profil ---- */
const ACT = 1.375,
  GOALS = { lose: ['Vazn tashlash', 0.85], keep: ['Saqlash', 1], gain: ["Vazn yig'ish", 1.15] }
const lastKg = () => WEIGHT.at(-1).kg
const sgn = (n) => (n > 0 ? '+' : '') + df.format(n)
const diff = () => lastKg() - WEIGHT[0].kg
const retarget = () => {
  if (!USER.manual)
    TARGET =
      Math.round(
        ((10 * lastKg() + 6.25 * USER.height - 5 * USER.age + 5) * ACT * GOALS[USER.goal][1]) / 10,
      ) * 10
}
const logKg = (v) => {
  if (WEIGHT.at(-1).date === TODAY) WEIGHT.pop()
  WEIGHT.push({ date: TODAY, kg: v })
  retarget()
}
const number = (v) => Number(String(v).trim().replace(',', '.'))
const saveWeight = (input) => {
  const v = number(input.value)
  if (!(v >= 25 && v <= 300)) {
    input.focus()
    return toast('Vaznni 25 dan 300 kg gacha yozing')
  }
  const was = TARGET
  logKg(Math.round(v * 10) / 10)
  simRefresh()
  toast(
    `Vazn yozildi: ${kg(lastKg())}` + (was === TARGET ? '' : `. Yangi norma ${kc(TARGET)} kcal`),
  )
}
const field = (label, name, value, attr = 'inputmode="decimal"') =>
  `<label class="lf">${label}<input class="fld num" name="${name}" value="${value}" ${attr}></label>`
const DIALOGS = {
  body: () =>
    show(
      'body',
      "Tana ma'lumotlari",
      `<form data-form="body">${field('Yosh', 'age', USER.age)}${field("Bo'y (sm)", 'height', USER.height)}${field('Vazn (kg)', 'kg', df.format(lastKg()))}<p class="lfl">Maqsad</p><div class="chips">${Object.entries(
        GOALS,
      )
        .map(
          ([k, [t]]) =>
            `<button type="button" data-goal="${k}" aria-pressed="${USER.goal === k}">${t}</button>`,
        )
        .join(
          '',
        )}</div><p class="err" role="alert"></p><button class="btn pri wide">Saqlash</button></form>`,
    ),
  target: () =>
    show(
      'target',
      'Kunlik norma',
      `<form data-form="target">${field('Norma (kcal)', 'target', TARGET)}<p class="err" role="alert"></p><button class="btn pri wide">Saqlash</button>${USER.manual ? `<button type="button" class="lnk" data-auto>Avtomatik normaga qaytish</button>` : ''}</form>`,
    ),
  reminder: () =>
    show(
      'reminder',
      'Eslatma',
      `<form data-form="reminder"><p class="muted">Har kuni shu vaqtda Telegram botda keladi.</p>${field('Vaqt', 'time', USER.reminder ?? '20:30', 'type="time" required')}<button class="btn pri wide">${USER.reminder ? 'Saqlash' : 'Yoqish'}</button>${USER.reminder ? `<button type="button" class="lnk" data-off>Eslatmani o'chirish</button>` : ''}</form>`,
    ),
  security: () =>
    show(
      'security',
      'Xavfsizlik',
      `<div class="kvs"><div>Email<b>${USER.email}</b></div><div>Telegram<b>Ulangan</b></div></div><p class="lfl">Ochiq qurilmalar</p><div class="kvs">${DEVICES.map(([i, n, w], k) => `<div>${icon(i, 20)}<span>${n}<small class="muted">${w}</small></span>${k ? `<button class="lnk" data-kick="${k}">Chiqarish</button>` : ''}</div>`).join('')}</div>`,
    ),
  android: () =>
    show(
      'android',
      'Android ilova',
      `<p>LifeLogAI telefoningizda: ovqatni suratga oling, kaloriyani AI hisoblaydi.</p><a class="btn pri wide" href="/android" target="_blank" rel="noopener">Yuklab olish sahifasi</a>`,
    ),
  logout: () =>
    show(
      'logout',
      'Chiqish',
      `<p>Akkauntdan chiqasizmi?</p><div class="acts"><button class="btn wide bad" data-out>Chiqish</button><button class="btn wide" data-x>Bekor qilish</button></div>`,
    ),
}
const DEVICES = [
  ['laptop', 'Chrome, kompyuter', 'Shu qurilma'],
  ['smartphone', 'iPhone, Telegram', 'Kecha, 21:40'],
  ['smartphone', 'Android ilova', '3 kun oldin'],
]
const signedOut = () => {
  hide()
  const el = document.createElement('div')
  el.className = 'bye'
  el.innerHTML = `<h2>Namunadan chiqdingiz.</h2><button class="btn pri" data-again>Qaytadan kirish</button>`
  el.addEventListener('click', (e) => {
    if (!e.target.closest('[data-again]')) return
    location.hash = ''
    location.reload()
  })
  simHost.append(el)
  $('button', el).focus()
}

const err = (t) => {
  $('.err', dlg()).textContent = t
}
const ok = (t) => {
  retarget()
  hide()
  simRefresh()
  toast(t)
}
const FORMS = {
  text: (d) => (d.text.trim() ? analyze(null, d.text.trim()) : err('Nima yeganingizni yozing.')),
  grams: (d) => {
    const v = Math.round(number(d.g))
    if (!(v >= 1 && v <= 5000)) return err('1 dan 5000 gacha yozing.')
    flow.meal.items[flow.ask].g = v
    review()
  },
  item: (d) => {
    if (!d.text.trim()) return
    const m = flow.meal,
      only = flow.only
    m.items.push(...parse(d.text).map(({ f, g }) => ({ f, g })))
    if (!only) return redraw()
    hide()
    simRefresh()
    toast(`Qo'shildi: ${F[m.items.at(-1).f][0]}`)
  },
  body: (d) => {
    const a = number(d.age),
      h = number(d.height),
      w = number(d.kg)
    if (!(a >= 5 && a <= 100)) return err("Yosh 5 dan 100 gacha bo'lsin.")
    if (!(h >= 100 && h <= 250)) return err("Bo'y 100 dan 250 sm gacha bo'lsin.")
    if (!(w >= 25 && w <= 300)) return err("Vazn 25 dan 300 kg gacha bo'lsin.")
    Object.assign(USER, {
      age: Math.round(a),
      height: Math.round(h),
      goal: $('[data-goal][aria-pressed=true]').dataset.goal,
    })
    if (w !== lastKg()) logKg(Math.round(w * 10) / 10)
    retarget()
    ok(`Saqlandi. Norma ${kc(TARGET)} kcal`)
  },
  target: (d) => {
    const v = Math.round(number(d.target))
    if (!(v >= 800 && v <= 6000)) return err("Norma 800 dan 6000 gacha bo'lsin.")
    USER.manual = true
    TARGET = v
    ok(`Yangi norma ${kc(v)} kcal`)
  },
  reminder: (d) => {
    USER.reminder = d.time
    ok(`Eslatma: har kuni ${d.time}`)
  },
}
function onSubmit(e) {
  e.preventDefault()
  FORMS[e.target.dataset.form](Object.fromEntries(new FormData(e.target)))
}
function onInput(e) {
  const i = e.target.dataset.eg
  if (i === undefined) return
  const m = flow.meal,
    x = m.items[i]
  x.g = Math.max(0, Math.min(5000, +e.target.value || 0))
  $(`[data-ek="${i}"]`).textContent = kc((F[x.f][1] * x.g) / 100)
  $('[data-tot]').innerHTML = totals(m)
  if (flow.saved) simRefresh()
}
function onClick(e) {
  const g = (a) => e.target.closest(`[data-${a}]`)?.dataset[a]
  if (g('sim')) return /* umumiy tinglovchi bajaradi */
  if (g('x') !== undefined) hide()
  else if (g('shoot') !== undefined) {
    $('.cam').classList.add('flash')
    setTimeout(() => dlgKey === 'camera' && analyze('osh', ''), 260)
  } else if (g('gallery') !== undefined) openGallery()
  else if (g('pick')) analyze(g('pick'), '')
  else if (g('ex')) {
    const t = $('.ta')
    t.value = g('ex')
    t.focus()
  } else if (g('ans')) {
    flow.meal.items[flow.ask].g = +g('ans')
    review()
  } else if (g('review') !== undefined) review()
  else if (g('etype')) {
    flow.meal.type = g('etype')
    redraw()
  } else if (g('edel') !== undefined) {
    flow.meal.items.splice(+g('edel'), 1)
    redraw()
  } else if (g('save') !== undefined) saveMeal()
  else if (g('goal'))
    dlg()
      .querySelectorAll('[data-goal]')
      .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.goal === g('goal'))))
  else if (g('auto') !== undefined) {
    USER.manual = false
    retarget()
    ok(`Hisoblangan norma ${kc(TARGET)} kcal`)
  } else if (g('off') !== undefined) {
    USER.reminder = null
    ok("Eslatma o'chirildi")
  } else if (g('kick')) {
    const [d] = DEVICES.splice(+g('kick'), 1)
    DIALOGS.security()
    toast(`${d[1]}: chiqarildi`)
  } else if (g('out') !== undefined) signedOut()
}
/* Maketdagi tugmalar: data-sim="..." */
const SIM = {
  camera: openCamera,
  gallery: openGallery,
  text: () => openText(),
  additem: addItemDlg,
  weight: (b) => saveWeight($('input', b.parentElement)),
  send: () => {
    const v = $('.cmp input').value.trim()
    if (v) analyze(null, v)
  },
  delmeal: (b) => {
    if (b.dataset.sure) return removeMeal(flow?.meal ?? simMeal())
    b.dataset.sure = 1
    b.textContent = "Ha, o'chirilsin"
  },
  ...DIALOGS,
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-sim]')
  if (b) SIM[b.dataset.sim](b)
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.matches('.fld') && !e.target.form)
    e.target.parentElement.querySelector('[data-sim=weight]')?.click()
  if (e.key === 'Enter' && e.target.closest('.cmp')) SIM.send()
})

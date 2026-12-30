/* Created by: Abdulbosit */
let viewm = 'month',
  span = 60,
  mon = MONTH(TODAY)
const monday = ['Du', 'Se', 'Chor', 'Pay', 'Ju', 'Sha', 'Yak']
const inMonth = (iso) => MONTH(iso) === mon,
  has = (iso) => iso >= FIRST && iso <= TODAY
/* Hafta tasmasi: birinchi yozuvdan shu haftagacha, dushanbadan boshlanadi */
const start = shift(FIRST, -((dt(FIRST).getDay() + 6) % 7)),
  weeks = []
for (let d = start; d <= TODAY; d = shift(d, 7))
  weeks.push(Array.from({ length: 7 }, (_, i) => shift(d, i)))
const hd = (t, r = '') => `<div class="hd"><h1>${t}</h1>${r}</div>`
const rows = (d) =>
  d.meals
    .map(
      (m) =>
        `<button class="row" data-meal="${m.id}"><span><em>${mealTitle(m)}</em><span class="sm muted num">${TYPES[m.type]}, ${m.time}</span></span><b class="num">${kc(sum(m.items).kcal)}</b>${chev}</button>`,
    )
    .join('') || `<p class="none">Bu kunda ovqat yo'q.</p>`
const sumv = (d) => {
  const l = TARGET - d.t.kcal
  return `<div class="big num"><b>${kc(d.t.kcal)}</b><span>${kc(TARGET)} kcal dan</span></div><div class="track"><i class="${l < 0 ? 'over' : ''}" style="width:${Math.min(100, (d.t.kcal / TARGET) * 100)}%"></i></div><p style="font-weight:600;margin-bottom:16px" class="num">${l >= 0 ? `Yana ${kc(l)} kcal qoldi` : `Normadan ${kc(-l)} kcal oshdi`}</p><div class="m3 num"><div><b>${gr(d.t.p)}</b><span>Oqsil</span></div><div><b>${gr(d.t.fat)}</b><span>Yog'</span></div><div><b>${gr(d.t.c)}</b><span>Uglevod</span></div></div>`
}
const today = () => {
  const x = dt(cur),
    d = day(cur)
  return (
    hd(
      `${x.getDate()} ${MONTHS[x.getMonth()]} <span>${WD[x.getDay()]}</span>`,
      cur === TODAY ? '' : `<button class="lnk" data-day="${TODAY}">Bugun</button>`,
    ) +
    `<div class="strip">${weeks.map((w) => `<div class="wkp">${w.map((iso, i) => `<button class="wd ${iso === cur ? 'on' : ''}" data-day="${iso}" ${has(iso) ? '' : 'disabled'} aria-label="${fdate(iso)}">${monday[i]}${ring(day(iso).t.kcal, TARGET, 40, 4.5, dt(iso).getDate())}</button>`).join('')}</div>`).join('')}</div>
  <div class="sum">${sumv(d)}</div><h2 class="sec">Ovqatlar</h2>${rows(d)}`
  )
}
const history = () => {
  const s = `<div class="seg"><button data-view="week" aria-pressed="${viewm === 'week'}">Hafta</button><button data-view="month" aria-pressed="${viewm === 'month'}">Oy</button></div>`
  if (viewm === 'week') {
    const w = last7(TODAY)
    return (
      hd('Oxirgi 7 kun') +
      s +
      `<div class="wkb">${bars(w)}</div><h2 class="sec">Kunlar</h2>${[...w]
        .reverse()
        .map(
          (d) =>
            `<button class="row" style="min-height:56px" data-open="${d.iso}"><span>${fdate(d.iso)}</span><b class="num">${kc(d.t.kcal)}</b>${chev}</button>`,
        )
        .join('')}`
    )
  }
  const d = day(cur)
  return (
    hd(
      `${monthName(mon)} <span>${mon.slice(0, 4)}</span>`,
      `<div style="display:flex;margin-right:-12px"><button class="arr" aria-label="Oldingi oy" data-mon="-1" ${mon <= FIRST ? 'disabled' : ''}>${icon('chevron-left', 24)}</button><button class="arr" aria-label="Keyingi oy" data-mon="1" ${mon >= MONTH(TODAY) ? 'disabled' : ''}>${icon('chevron-right', 24)}</button></div>`,
    ) +
    s +
    `<div class="mon">${monday.map((x) => `<i>${x}</i>`).join('')}${monthCells(mon)
      .map((iso) =>
        inMonth(iso)
          ? `<button class="cd ${iso === cur ? 'on' : ''}" data-day="${iso}" ${has(iso) ? '' : 'disabled'} aria-label="${fdate(iso)}">${ring(day(iso).t.kcal, TARGET, 42, 4.5, dt(iso).getDate())}</button>`
          : '<span></span>',
      )
      .join('')}</div>
  <h2 class="sec agh">${fdate(cur)}<span class="num">${kc(d.t.kcal)} / ${kc(TARGET)} kcal</span></h2>${rows(d)}`
  )
}
const weight = () => {
  const pts = WEIGHT.filter((p) => p.date >= shift(TODAY, -span)),
    c = pts.at(-1).kg - pts[0].kg
  return (
    hd('Vazn') +
    `<div class="seg">${[
      [30, '30 kun'],
      [60, '60 kun'],
    ]
      .map(([n, t]) => `<button data-span="${n}" aria-pressed="${span === n}">${t}</button>`)
      .join('')}</div>
  <div class="sum" style="padding-bottom:6px"><div class="big num"><b>${df.format(WEIGHT.at(-1).kg)}</b><span>kg</span></div><p class="num" style="font-weight:600;margin-top:12px">${c > 0 ? '+' : ''}${df.format(c)} kg, ${span} kun ichida</p></div><div data-chart="full" data-days="${span}" style="height:240px;margin:0 4px 14px"></div>
  <h2 class="sec">Bugungi vazn</h2><div class="pad" style="display:flex;gap:10px;padding-bottom:20px"><input class="fld num" style="min-width:0;height:48px" inputmode="decimal" placeholder="81,8" aria-label="Vazn (kg)"><button class="btn pri" style="min-height:48px" data-sim="weight">Saqlash</button></div>
  <h2 class="sec">Yozuvlar</h2>${[...WEIGHT]
    .reverse()
    .slice(0, 10)
    .map(
      (p) =>
        `<div class="row num" style="min-height:54px"><span>${fdate(p.date)}</span><b>${kg(p.kg)}</b></div>`,
    )
    .join('')}`
  )
}
const kv = (a, b) =>
  `<div class="row num" style="min-height:54px"><span>${a}</span><b>${b}</b></div>`
const go = (a, b, t, st = '') =>
  `<button class="row num" style="min-height:54px;${st}" data-sim="${t}"><span>${a}</span>${b ? `<b>${b}</b>` : ''}${chev}</button>`
const profile = () =>
  hd('Profil', `<button class="lnk" data-sim="body">Tahrirlash</button>`) +
  `<div class="who"><span>${USER.name[0]}</span><div><h2>${USER.name}</h2><p class="muted sm">${USER.email}</p></div></div>
  <h2 class="sec">Tana ma'lumotlari</h2>${kv('Yosh', USER.age)}${kv("Bo'y", USER.height + ' sm')}${kv('Vazn', kg(WEIGHT.at(-1).kg))}${kv('Maqsad', GOALS[USER.goal][0])}
  <h2 class="sec">Kun tartibi</h2>${go('Kunlik norma', kc(TARGET) + ' kcal', 'target')}${go('Eslatma', USER.reminder ?? "O'chiq", 'reminder')}
  <h2 class="sec agh">AI limiti<span class="num">${kc(USER.used)} / ${kc(USER.limit)} token</span></h2><div class="pad" style="padding-block:8px 20px"><div class="track"><i style="width:${(USER.used / USER.limit) * 100}%"></i></div></div>
  <h2 class="sec">Sozlamalar</h2>${themeSeg()}<div style="height:10px"></div>${go('Xavfsizlik', '', 'security')}${go('Android ilova', '', 'android')}${go('Chiqish', '', 'logout', 'color:var(--danger)')}`
const PAGES = { today, history, weight, profile }
const TABS = [
  ['today', 'Bugun'],
  ['history', 'Tarix'],
  ['weight', 'Vazn'],
  ['profile', 'Profil'],
]
stage.innerHTML = `<div class="view"></div><div class="foot"></div><div id="p"></div>`
const cmpBtn = (v) =>
  v.trim()
    ? `<button class="shot" data-sim="send" aria-label="Yuborish">${icon('arrow-up', 26)}</button>`
    : `<button class="shot" data-sim="camera" aria-label="Rasmga olish">${icon('camera', 25)}</button>`
const render = (top = true) => {
  const k = PAGES[page()] ? page() : 'today',
    v = $('.view'),
    comp = k === 'today' && cur === TODAY
  v.innerHTML = PAGES[k]()
  v.classList.toggle('comp', comp)
  drawCharts()
  $('.foot').innerHTML =
    (comp
      ? `<div class="cmp"><label><input placeholder="Nima yedingiz?" aria-label="Nima yedingiz?"><button data-sim="gallery" aria-label="Galereyadan tanlash">${icon('image', 22)}</button></label><span id="cb">${cmpBtn('')}</span></div>`
      : '') +
    `<nav class="tabs" aria-label="Asosiy menyu">${TABS.map(([i, t]) => `<a href="#${i}" ${i === k ? 'aria-current="page"' : ''}>${appIcon(i, 30)}${t}</a>`).join('')}</nav>`
  if (top) v.scrollTop = 0
  const s = $('.strip')
  if (s) s.scrollLeft = weeks.findIndex((w) => w.includes(cur)) * s.clientWidth
}
const refreshMeal = () => {
  const m = meal(),
    was = $('.push'),
    y = was?.scrollTop ?? 0
  $('#p').innerHTML =
    `<div class="push" ${was ? 'style="animation:none"' : ''}><button class="back" data-back>${icon('chevron-left', 24)}${fdate(cur)}</button><div class="pad"><h2>${mealTitle(m)}</h2><p class="muted num" style="margin:4px 0 18px">${TYPES[m.type]}, ${m.time}</p>${mealBody(m)}</div></div>`
  $('.push').scrollTop = y
}
const back = () => {
  const p = $('.push')
  if (!p) return
  const y = $('.view').scrollTop
  render(false)
  $('.view').scrollTop = y
  p.classList.add('go')
  setTimeout(() => p.remove(), 280)
}
const mealGone = back
const simRefresh = () => {
    const y = $('.view').scrollTop
    render(false)
    $('.view').scrollTop = y
    if ($('.push') && meal()) refreshMeal()
  },
  simMeal = () => meal(),
  simGone = () => back()
const simSaved = () => {
  $('#p').innerHTML = ''
  cur = TODAY
  if (['', 'today'].includes(page())) render(false)
  else location.hash = 'today'
}
addEventListener('hashchange', () => {
  mon = MONTH(TODAY)
  $('#p').innerHTML = ''
  if (page() !== 'today' || !keep) cur = TODAY
  keep = false
  render()
})
let keep = false
phone.addEventListener('input', (e) => {
  if (e.target.closest('.cmp')) $('#cb').innerHTML = cmpBtn(e.target.value)
})
phone.addEventListener('click', (e) => {
  const g = (a) => e.target.closest(`[data-${a}]`)?.dataset[a]
  if (g('back') !== undefined) return back()
  if (g('meal')) {
    mealId = +g('meal')
    return refreshMeal()
  }
  if (g('open')) {
    cur = g('open')
    keep = true
    location.hash = 'today'
    return
  }
  if (g('mon')) {
    mon = MONTH(shift(mon, +g('mon') > 0 ? 31 : -1))
    cur = mon === MONTH(TODAY) ? TODAY : shift(MONTH(shift(mon, 31)), -1)
  } else if (g('day')) cur = g('day')
  else if (g('view')) viewm = g('view')
  else if (g('span')) span = +g('span')
  else return
  render(false)
})
document.addEventListener('keydown', (e) => e.key === 'Escape' && back())
render()
if (new URLSearchParams(location.search).get('open') === 'meal') {
  mealId = DAYS[TODAY][1].id
  refreshMeal()
}

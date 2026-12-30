/* Created by: Abdulbosit */
const root = $('#root')
let cur = TODAY,
  sel = DAYS[TODAY][1].id,
  view = 'month',
  span = 60,
  mon = MONTH(TODAY)
const NAV = [
  ['today', 'Bugun'],
  ['history', 'Tarix'],
  ['weight', 'Vazn'],
  ['profile', 'Profil'],
]
const monday = ['Du', 'Se', 'Chor', 'Pay', 'Ju', 'Sha', 'Yak']
const inMonth = (iso) => MONTH(iso) === mon,
  has = (iso) => iso >= FIRST && iso <= TODAY
const side = (
  p,
) => `<aside class="side"><nav aria-label="Asosiy menyu">${NAV.map(([k, t]) => `<a class="nav" href="#${k}" ${p === k ? 'aria-current="page"' : ''}>${appIcon(k, 28)}${t}</a>`).join('')}</nav>
  ${
    p === 'today'
      ? `<div class="cal"><h3>${monthName(mon)}</h3><div class="cg">${monday.map((d) => `<i>${d}</i>`).join('')}${monthCells(
          mon,
        )
          .map((iso) => {
            const ok = inMonth(iso) && has(iso)
            return inMonth(iso)
              ? `<button class="cd ${iso === cur ? 'on' : ''}" data-day="${iso}" ${ok ? '' : 'disabled'} aria-label="${fdate(iso)}">${ring(day(iso).t.kcal, TARGET, 29, 3, dt(iso).getDate())}</button>`
              : '<span></span>'
          })
          .join('')}</div></div>`
      : ''
  }
  <div class="lim num"><p><span>AI limiti</span><span class="muted">${Math.round((USER.used / USER.limit) * 100)}%</span></p><div class="track"><i style="width:${(USER.used / USER.limit) * 100}%"></i></div></div></aside>`
const bar = (h, mid = '', right = '<span></span>') =>
  `<div class="bar2"><h1>${h}</h1><div>${mid}</div><div>${right}</div></div>`
const detail = (m) => {
  if (!m) return `<div class="none"><p>Bu kunda ovqat yo'q.</p></div>`
  const t = sum(m.items)
  return `<h2>${mealTitle(m)}</h2><p class="k muted num">${TYPES[m.type]}, ${m.time}</p>
  ${photoHtml(m)}
  <div class="tot num"><div><b id="tk">${kc(t.kcal)}</b><span>kcal</span></div><div><b id="tp">${gr(t.p)}</b><span>Oqsil</span></div><div><b id="tf">${gr(t.fat)}</b><span>Yog'</span></div><div><b id="tc">${gr(t.c)}</b><span>Uglevod</span></div></div>
  ${m.items.map((x, i) => `<div class="it num"><span>${esc(F[x.f][0])}</span><span class="gw"><input class="fld num" type="number" min="1" max="5000" value="${x.g}" data-g="${i}" aria-label="${esc(F[x.f][0])}, gramm"><i>g</i></span><b data-k="${i}">${kc((F[x.f][1] * x.g) / 100)}</b><button class="del" data-del="${i}" aria-label="${esc(F[x.f][0])}ni o'chirish">${icon('trash-2', 18)}</button></div>`).join('')}
  <button class="nav addr" style="margin:8px 0 0 -10px;width:auto" data-sim="additem">${icon('plus', 20)}Mahsulot qo'shish</button>
  <div class="types"><p class="sm muted">Ovqat turi</p><div class="seg">${Object.entries(TYPES)
    .map(([k, v]) => `<button data-type="${k}" aria-pressed="${m.type === k}">${v}</button>`)
    .join('')}</div></div>${delBtn.replace(' wide', '')}`
}
const dayTop = (d) => {
  const left = TARGET - d.t.kcal
  return `${ring(d.t.kcal, TARGET, 148, 14, `<b class="num">${kc(d.t.kcal)}</b><span class="muted num">${kc(TARGET)} dan</span>`)}<div><h2 class="num">${left >= 0 ? `Yana ${kc(left)} kcal` : `${kc(-left)} kcal oshdi`}</h2><dl class="num"><dt>Oqsil</dt><dd>${gr(d.t.p)}</dd><dt>Yog'</dt><dd>${gr(d.t.fat)}</dd><dt>Uglevod</dt><dd>${gr(d.t.c)}</dd></dl></div>`
}
const today = () => {
  const d = day(cur),
    m = d.meals.find((x) => x.id === sel) ?? d.meals[0]
  const x = dt(cur)
  return (
    bar(
      `${x.getDate()} ${MONTHS[x.getMonth()]} <span>${WD[x.getDay()]}</span>`,
      '',
      `<button class="arr" data-go="-1" aria-label="Oldingi kun" ${cur === FIRST ? 'disabled' : ''}>${icon('chevron-left', 22)}</button><button class="tl" data-day="${TODAY}">Bugun</button><button class="arr" data-go="1" aria-label="Keyingi kun" ${cur === TODAY ? 'disabled' : ''}>${icon('chevron-right', 22)}</button>`,
    ) +
    `<div class="cols"><section aria-label="Kun"><div class="sumr">${dayTop(d)}</div>${d.meals.map((k) => `<button class="mrow" data-meal="${k.id}" aria-pressed="${m?.id === k.id}"><span class="g"><span class="n">${mealTitle(k)}</span><span class="sm muted num">${TYPES[k.type]}, ${k.time}</span></span><b class="num" data-mk="${k.id}">${kc(sum(k.items).kcal)} kcal</b></button>`).join('')}${cur === TODAY ? `<button class="mrow addr" data-menu="add">${`<span class="pl">${icon('plus', 20)}</span>`}Ovqat qo'shish</button>` : ''}</section><section class="det" aria-label="Ovqat tafsiloti">${detail(m)}</section></div>`
  )
}
const history = () => {
  const s = `<div class="seg"><button data-view="week" aria-pressed="${view === 'week'}">Hafta</button><button data-view="month" aria-pressed="${view === 'month'}">Oy</button></div>`
  if (view === 'week') {
    const w = last7(TODAY)
    return (
      bar(`Oxirgi 7 kun`, s) +
      `<div class="week">${bars(w)}<div class="wk">${w.map((d) => `<button data-open="${d.iso}"><b>${fdate(d.iso)}</b>${d.meals.map((m) => `<span>${mealTitle(m)}<b class="num">${kc(sum(m.items).kcal)} kcal</b></span>`).join('') || '<span class="muted">Yozuv yo\'q</span>'}</button>`).join('')}</div></div>`
    )
  }
  return (
    bar(
      `${monthName(mon)} <span>${mon.slice(0, 4)}</span>`,
      s,
      `<button class="arr" aria-label="Oldingi oy" data-mon="-1" ${mon <= FIRST ? 'disabled' : ''}>${icon('chevron-left', 22)}</button><button class="arr" aria-label="Keyingi oy" data-mon="1" ${mon >= MONTH(TODAY) ? 'disabled' : ''}>${icon('chevron-right', 22)}</button>`,
    ) +
    `<div class="month">${monday.map((d) => `<i class="${d === WD[dt(TODAY).getDay()] ? 'now' : ''}">${d}</i>`).join('')}${monthCells(
      mon,
    )
      .map((iso) => {
        const ok = inMonth(iso) && has(iso),
          d = day(iso)
        return `<button class="md ${iso === TODAY ? 'now' : ''} ${inMonth(iso) ? '' : 'out'}" ${ok ? `data-open="${iso}" aria-label="${fdate(iso)}, ${kc(d.t.kcal)} kcal"` : 'disabled'}><em class="num">${dt(iso).getDate()}</em>${ok && d.meals.length ? ring(d.t.kcal, TARGET, 78, 8, `<span class="num">${kc(d.t.kcal)}</span>`) : ''}</button>`
      })
      .join('')}</div>`
  )
}
const weight = () => {
  const pts = WEIGHT.filter((p) => p.date >= shift(TODAY, -span)),
    c = pts.at(-1).kg - pts[0].kg
  return (
    bar(
      'Vazn',
      `<div class="seg">${[
        [30, '30 kun'],
        [60, '60 kun'],
      ]
        .map(([n, t]) => `<button data-span="${n}" aria-pressed="${span === n}">${t}</button>`)
        .join('')}</div>`,
    ) +
    `<div class="cols wcols"><section class="wl"><p class="num"><span class="xl2">${kg(WEIGHT.at(-1).kg)}</span></p><p class="muted num" style="margin:8px 0 20px">${c > 0 ? '+' : ''}${df.format(c)} kg, ${span} kun ichida</p><div data-chart="full" data-days="${span}" style="flex:1;min-height:0"></div></section>
  <section class="wr"><h2>Bugungi vazn</h2><div style="display:flex;gap:8px;margin-bottom:32px"><input class="fld num" inputmode="decimal" placeholder="81,8" aria-label="Vazn (kg)"><button class="btn pri" data-sim="weight">Saqlash</button></div><h2>Yozuvlar</h2>${[
    ...WEIGHT,
  ]
    .reverse()
    .slice(0, 10)
    .map((p) => `<div class="kv num">${fdate(p.date)}<b>${kg(p.kg)}</b></div>`)
    .join('')}</section></div>`
  )
}
const tb = (t, k) => `<button class="tl" style="margin-right:-10px" data-sim="${k}">${t}</button>`
const profile = () =>
  bar('Profil') +
  `<div class="pf"><div class="who"><span>${USER.name[0]}</span><div><h2>${USER.name}</h2><p class="muted">${USER.email}</p></div><button class="btn" data-sim="logout">Chiqish</button></div>
  <section><h2>Tana ma'lumotlari</h2><div class="kv">Yosh<b class="num">${USER.age}</b></div><div class="kv">Bo'y<b class="num">${USER.height} sm</b></div><div class="kv">Vazn<b class="num">${kg(WEIGHT.at(-1).kg)}</b></div><div class="kv">Maqsad<b>${GOALS[USER.goal][0]}</b></div><div class="kv"><span></span>${tb('Tahrirlash', 'body')}</div></section>
  <section><h2>Kunlik norma</h2><p style="margin-bottom:12px"><span class="xl2 num">${kc(TARGET)}</span> kcal</p><div class="kv"><span class="muted">${USER.manual ? "Qo'lda kiritilgan" : 'Hisoblangan'}</span>${tb("O'zgartirish", 'target')}</div><h2 style="margin-top:28px">Eslatma</h2><div class="kv num"><span>${USER.reminder ? `Har kuni ${USER.reminder} da, Telegram botda` : "O'chirilgan"}</span>${tb("O'zgartirish", 'reminder')}</div></section>
  <section><h2>AI limiti</h2><div class="track" style="margin:16px 0 10px"><i style="width:${(USER.used / USER.limit) * 100}%"></i></div><p class="muted num sm">Bugun ${kc(USER.used)} / ${kc(USER.limit)} token</p><div class="kv">Tarif<b>${USER.plan}</b></div></section>
  <section><h2>Akkaunt</h2><div class="kv">Xavfsizlik${tb('Ochish', 'security')}</div><div class="kv">Android ilova${tb('Ochish', 'android')}</div></section></div>`
const PAGES = {
  today: [today, 'Bugun'],
  history: [history, 'Tarix'],
  weight: [weight, 'Vazn'],
  profile: [profile, 'Profil'],
}
const render = () => {
  const y = $('.det')?.scrollTop ?? 0
  const k = PAGES[location.hash.slice(1)] ? location.hash.slice(1) : 'today'
  root.innerHTML =
    topbar(PAGES[k][1]) +
    `<div class="win">${side(k)}<main class="main">${PAGES[k][0]()}</main></div>`
  drawCharts()
  if ($('.det')) $('.det').scrollTop = y
}
const simHost = document.body,
  simRefresh = () => render(),
  simMeal = () => meal(),
  simGone = () => {
    sel = 0
    render()
  }
const simSaved = (m) => {
  cur = TODAY
  mon = MONTH(TODAY)
  sel = m.id
  if (['', 'today'].includes(location.hash.slice(1))) render()
  else location.hash = 'today'
}
addEventListener('hashchange', () => {
  if (location.hash === '#today' || !location.hash) mon = MONTH(cur)
  render()
})
const meal = () => {
  const ms = DAYS[cur]
  return ms.find((m) => m.id === sel) ?? ms[0]
}
root.addEventListener('click', (e) => {
  const g = (a) => e.target.closest(`[data-${a}]`)?.dataset[a]
  const open = g('open'),
    d = g('day')
  if (open) {
    cur = open
    sel = 0
    location.hash = 'today'
    return
  }
  if (d) {
    cur = d
    sel = 0
    mon = MONTH(cur)
  } else if (g('go')) {
    cur = shift(cur, +g('go'))
    sel = 0
    mon = MONTH(cur)
  } else if (g('mon')) mon = MONTH(shift(mon, +g('mon') > 0 ? 31 : -1))
  else if (g('meal')) sel = +g('meal')
  else if (g('view')) view = g('view')
  else if (g('span')) span = +g('span')
  else if (g('type')) meal().type = g('type')
  else if (g('del') !== undefined) {
    const m = meal()
    m.items.splice(+g('del'), 1)
    if (!m.items.length) DAYS[cur] = DAYS[cur].filter((x) => x !== m)
  } else return
  render()
})
/* Gramm o'zgarsa hisob shu zahoti yangilanadi */
root.addEventListener('input', (e) => {
  const i = e.target.dataset.g
  if (i === undefined) return
  const m = meal(),
    x = m.items[i]
  x.g = Math.max(0, Math.min(5000, +e.target.value || 0))
  const t = sum(m.items)
  $(`[data-k="${i}"]`).textContent = kc((F[x.f][1] * x.g) / 100)
  $('#tk').textContent = kc(t.kcal)
  $('#tp').textContent = gr(t.p)
  $('#tf').textContent = gr(t.fat)
  $('#tc').textContent = gr(t.c)
  $(`[data-mk="${m.id}"]`).textContent = kc(t.kcal) + ' kcal'
  $('.sumr').innerHTML = dayTop(day(cur))
})
render()

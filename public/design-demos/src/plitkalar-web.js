/* Created by: Abdulbosit */
const root = $('#root')
let tab = 'days',
  cur = TODAY
const tile = (o) =>
  `<section class="tile ${o.w ? 'w' + o.w : ''} ${o.href ? 'link' : ''} ${o.cls ?? ''}"><div class="th">${o.href ? `<a href="${o.href}">` : '<div>'}${appIcon(o.app, 42)}<span><h2>${o.title}</h2><p class="num">${o.sub}</p></span>${o.href ? '</a>' : '</div>'}${o.act ?? ''}</div><div class="tb2 ${o.bc ?? ''}">${o.body}</div></section>`
const dayBody = (d) => {
  const left = TARGET - d.t.kcal
  return `<div class="day">${ring(d.t.kcal, TARGET, 184, 16, `<b class="num">${kc(d.t.kcal)}</b><span class="muted num">${kc(TARGET)} kcal dan</span>`)}<div class="left"><b class="num">${left >= 0 ? `Yana ${kc(left)} kcal` : `${kc(-left)} kcal oshdi`}</b><div class="mac num"><div>Oqsil<b>${gr(d.t.p)}</b></div><div>Yog'<b>${gr(d.t.fat)}</b></div><div>Uglevod<b>${gr(d.t.c)}</b></div></div></div></div>`
}
const mealRow = (m) =>
  `<button class="row" data-meal="${m.id}"><span class="g"><span class="n" style="display:block">${mealTitle(m)}</span><span class="sm muted num">${TYPES[m.type]}, ${m.time}</span></span><b class="num">${kc(sum(m.items).kcal)}</b></button>`
const plusAct = `<button class="act" data-menu="add" aria-label="Ovqat qo'shish">${icon('plus', 24)}</button>`

const home = () => {
  const d = day(TODAY),
    w = last7(TODAY),
    avg = w.filter((x) => x.t.kcal)
  return `<main><div class="grid">
  <a class="tile link me" href="#profile"><span class="big">${USER.name[0]}</span><span><h1>${USER.name}</h1><p class="muted">${USER.email}</p><p class="pl" style="margin-top:10px">Maqsad: ${GOALS[USER.goal][0].toLowerCase()}</p></span></a>
  ${tile({ w: 2, app: 'today', href: '#today', title: 'Bugun', sub: fdate(TODAY), body: dayBody(d) })}
  ${tile({ w: 2, app: 'meals', href: '#today', title: 'Ovqatlar', sub: `Bugun ${d.meals.length} ta, ${kc(d.t.kcal)} kcal`, act: plusAct, body: `<div class="two">${d.meals.map(mealRow).join('')}</div>` })}
  ${tile({ app: 'weight', href: '#weight', title: 'Vazn', sub: `${sgn(diff())} kg boshidan`, bc: 'wt', body: `<b class="num">${kg(WEIGHT.at(-1).kg)}</b><div data-chart="mini"></div>` })}
  <nav class="tile launch" aria-label="Bo'limlar">${launcher(52)}</nav>
  ${tile({ w: 2, app: 'history', href: '#history', title: 'Tarix', sub: `Oxirgi 7 kun, o'rtacha ${kc(avg.reduce((a, x) => a + x.t.kcal, 0) / avg.length)} kcal`, body: bars(w) })}
  </div></main>
  <footer class="foot"><div>
   <a href="#profile"><h3>Tarif ${icon('chevron-right', 20)}</h3><b>${USER.plan}</b><p class="muted sm">Kuniga ${kc(USER.limit)} token</p></a>
   <a href="#profile"><h3>AI limiti ${icon('chevron-right', 20)}</h3><div class="track"><i style="width:${(USER.used / USER.limit) * 100}%"></i></div><b class="num">${kc(USER.used)} ishlatildi</b><p class="muted sm num">${kc(USER.limit)} tokendan, ${Math.round((USER.used / USER.limit) * 100)}%</p></a>
   <a href="#profile"><h3>Eslatma ${icon('chevron-right', 20)}</h3><b class="num">${USER.reminder ? `Har kuni ${USER.reminder} da` : "O'chirilgan"}</b><p class="muted sm">Telegram botga keladi</p></a>
  </div></footer>`
}

const dayPage = (title, iso, head) => {
  const d = day(iso)
  return `<main><div class="ph"><h1>${title}</h1>${head}</div><div class="grid">
  ${tile({ w: 2, app: 'today', title: 'Kaloriya', sub: fdate(iso), body: dayBody(d) })}
  <nav class="tile launch" aria-label="Bo'limlar">${launcher(52)}</nav>
  ${tile({ w: 3, cls: 'auto', app: 'meals', title: 'Ovqatlar', sub: d.meals.length ? `${d.meals.length} ta, ${kc(d.t.kcal)} kcal` : "Yozuv yo'q", act: iso === TODAY ? plusAct : '', body: d.meals.length ? `<div class="two">${d.meals.map(mealRow).join('')}</div>` : `<div class="empty">Bu kunda ovqat yo'q.</div>` })}
  </div></main>`
}
const seg = `<div class="seg"><button data-tab="days" aria-pressed="T1">Kunlar</button><button data-tab="week" aria-pressed="T2">Hafta</button></div>`
const history = () => {
  const s = seg.replace('T1', tab === 'days').replace('T2', tab === 'week')
  if (tab === 'days')
    return dayPage(
      'Tarix',
      cur,
      `<div><button class="arr" data-go="-1" aria-label="Oldingi kun" ${cur === FIRST ? 'disabled' : ''}>${icon('chevron-left', 24)}</button><span class="dn num">${fdate(cur)}</span><button class="arr" data-go="1" aria-label="Keyingi kun" ${cur === TODAY ? 'disabled' : ''}>${icon('chevron-right', 24)}</button><span style="width:14px"></span>${s}</div>`,
    )
  const w = last7(TODAY)
  return `<main><div class="ph"><h1>Tarix</h1>${s}</div><div class="grid">${tile({ w: 3, app: 'history', title: 'Oxirgi 7 kun', sub: `Norma ${kc(TARGET)} kcal`, body: bars(w) })}
  ${tile({
    w: 3,
    cls: 'auto',
    app: 'meals',
    title: 'Kunlar',
    sub: 'Ochish uchun kunni bosing',
    body: `<div class="two">${[...w]
      .reverse()
      .map(
        (d) =>
          `<button class="row" data-day="${d.iso}"><span class="g n">${fdate(d.iso)}</span><b class="num">${kc(d.t.kcal)} kcal</b></button>`,
      )
      .join('')}</div>`,
  })}</div></main>`
}
const weight = () => `<main><div class="ph"><h1>Vazn</h1></div><div class="grid">
  ${tile({ w: 2, app: 'weight', title: kg(WEIGHT.at(-1).kg), sub: `${sgn(diff())} kg boshidan`, body: `<div data-chart="full" style="height:100%"></div>` })}
  ${tile({ app: 'add', title: 'Bugungi vazn', sub: 'Kilogrammda', body: `<div class="stk"><input class="fld num" inputmode="decimal" placeholder="81,8" aria-label="Vazn (kg)"><button class="btn pri" data-sim="weight">Saqlash</button><p class="sm muted">Yangi vazn saqlansa, kunlik norma ham qayta hisoblanadi.</p></div>` })}
  ${tile({
    w: 3,
    cls: 'auto',
    app: 'weight',
    title: 'Yozuvlar',
    sub: `Oxirgi ${Math.min(10, WEIGHT.length)} ta`,
    body: `<div class="two">${[...WEIGHT]
      .reverse()
      .slice(0, 10)
      .map(
        (p) =>
          `<div class="row"><span class="g n">${fdate(p.date)}</span><b class="num">${kg(p.kg)}</b></div>`,
      )
      .join('')}</div>`,
  })}</div></main>`
const profile = () => `<main><div class="ph"><h1>Profil</h1></div><div class="grid">
  <section class="tile me"><span class="big">${USER.name[0]}</span><span><h1>${USER.name}</h1><p class="muted">${USER.email}</p><p class="pl" style="margin-top:10px">Tarif: ${USER.plan}</p></span></section>
  ${tile({ w: 2, app: 'profile', title: "Tana ma'lumotlari", sub: 'Norma shulardan hisoblanadi', act: `<button class="act" data-sim="body" aria-label="Tahrirlash">${icon('pencil', 20)}</button>`, body: `<div class="kv">Yosh<b class="num">${USER.age}</b></div><div class="kv">Bo'y<b class="num">${USER.height} sm</b></div><div class="kv">Vazn<b class="num">${kg(WEIGHT.at(-1).kg)}</b></div><div class="kv">Maqsad<b>${GOALS[USER.goal][0]}</b></div>` })}
  ${tile({ app: 'today', title: 'Kunlik norma', sub: USER.manual ? "Qo'lda kiritilgan" : 'Hisoblangan', body: `<div class="stk"><span><span class="xl2 num">${kc(TARGET)}</span> kcal</span><button class="btn" data-sim="target">O'zgartirish</button></div>` })}
  ${tile({ app: 'bell', title: 'Eslatma', sub: 'Telegram botda', body: `<div class="stk"><span class="xl2 num">${USER.reminder ?? "O'chiq"}</span><button class="btn" data-sim="reminder">O'zgartirish</button></div>` })}
  ${tile({ app: 'security', title: 'Akkaunt', sub: 'Xavfsizlik va ilova', body: `<div class="kv"><button data-sim="security">Xavfsizlik</button></div><div class="kv"><button data-sim="android">Android ilova</button></div><div class="kv"><button data-sim="logout" style="color:var(--danger)">Chiqish</button></div>` })}
  </div></main>`
const PAGES = {
  home: [home, ''],
  today: [() => dayPage('Bugun', TODAY, ''), 'Bugun'],
  history: [history, 'Tarix'],
  weight: [weight, 'Vazn'],
  profile: [profile, 'Profil'],
}
const sky = `<div class="sky">${[
  [300, '--a3'],
  [236, '--a2'],
  [180, '--a1'],
  [128, '--a0'],
]
  .map(([d, c]) => `<i style="--d:${d}vmax;--c:var(${c})"></i>`)
  .join('')}</div>`
const render = (top = true) => {
  const [f, t] = PAGES[location.hash.slice(1)] ?? PAGES.home
  root.innerHTML = sky + topbar(t) + f()
  drawCharts()
  if (top) scrollTo(0, 0)
}
const simHost = document.body,
  simRefresh = () => render(false),
  simMeal = () => flow?.meal,
  simGone = simRefresh
const simSaved = () => {
  cur = TODAY
  if (['', 'home', 'today'].includes(location.hash.slice(1))) render(false)
  else location.hash = 'today'
}
addEventListener('hashchange', () => render())
root.addEventListener('click', (e) => {
  const mid = e.target.closest('[data-meal]')?.dataset.meal
  if (mid)
    return openMeal(
      Object.values(DAYS)
        .flat()
        .find((m) => m.id === +mid),
    )
  const g = e.target.closest('[data-go]'),
    t = e.target.closest('[data-tab]'),
    d = e.target.closest('[data-day]')
  if (g) cur = shift(cur, +g.dataset.go)
  if (t) tab = t.dataset.tab
  if (d) {
    cur = d.dataset.day
    tab = 'days'
  }
  if (g || t || d) render(!!d)
})
render()

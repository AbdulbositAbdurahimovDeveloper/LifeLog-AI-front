/* Created by: Abdulbosit */
let tab = 'days'
const tile = (o) => {
  const t = o.href ? 'a' : 'section'
  return `<${t} class="tile ${o.sq ? 'sq' : ''}" ${o.href ? `href="${o.href}"` : ''}><div class="th">${appIcon(o.app, o.sq ? 32 : 40)}<span><h2>${o.title}</h2>${o.sub ? `<p class="num">${o.sub}</p>` : ''}</span>${o.act ?? ''}</div><div class="tb2 ${o.bc ?? ''}">${o.body}</div></${t}>`
}
const left = (d) => {
  const l = TARGET - d.t.kcal
  return l >= 0 ? `Yana ${kc(l)} kcal` : `${kc(-l)} kcal oshdi`
}
const dayTile = (d) =>
  tile({
    app: 'today',
    title: left(d),
    sub: `Norma ${kc(TARGET)} kcal`,
    body: `<div class="day">${ring(d.t.kcal, TARGET, 140, 13, `<b class="num">${kc(d.t.kcal)}</b><span class="muted">kcal</span>`)}<div class="mac num"><div>Oqsil<b>${gr(d.t.p)}</b></div><div>Yog'<b>${gr(d.t.fat)}</b></div><div>Uglevod<b>${gr(d.t.c)}</b></div></div></div>`,
  })
const mealsTile = (d) =>
  tile({
    app: 'meals',
    title: 'Ovqatlar',
    sub: d.meals.length ? `${d.meals.length} ta` : "Yozuv yo'q",
    bc: 'rows',
    act:
      d.iso === TODAY
        ? `<button class="act" data-add aria-label="Ovqat qo'shish">${icon('plus', 24)}</button>`
        : '',
    body:
      d.meals
        .map(
          (m) =>
            `<button class="row" data-meal="${m.id}"><span><em>${mealTitle(m)}</em><span class="sm muted num">${TYPES[m.type]}, ${m.time}</span></span><b class="num">${kc(sum(m.items).kcal)}</b></button>`,
        )
        .join('') ||
      `<p class="muted" style="padding:20px 0;text-align:center">Bu kunda ovqat yo'q.</p>`,
  })
const hd = (t, p = '', r = '') =>
  `<div class="hd"><div><h1>${t}</h1>${p ? `<p>${p}</p>` : ''}</div>${r}</div>`
const home = () => {
  const d = day(TODAY),
    w = last7(TODAY)
  return (
    hd(
      'Bugun',
      fdate(TODAY),
      `<a class="ava" href="#profile" aria-label="Profil">${USER.name[0]}</a>`,
    ) +
    `<div class="g">${dayTile(d)}${mealsTile(d)}
  ${tile({ sq: 1, href: '#weight', app: 'weight', title: 'Vazn', body: `<span class="big num">${kg(WEIGHT.at(-1).kg)}</span><div class="fill" data-chart="mini"></div>` })}
  ${tile({ sq: 1, href: '#history', app: 'history', title: 'Hafta', body: `<div class="fill">${bars(w)}</div>` })}
  ${tile({ sq: 1, href: '#profile', app: 'ai', title: 'AI limiti', body: `<span class="big num">${Math.round((USER.used / USER.limit) * 100)}%</span><span class="sm muted" style="flex:1">bugun ishlatildi</span><div class="track"><i style="width:${(USER.used / USER.limit) * 100}%"></i></div>` })}
  ${tile({ sq: 1, href: '#profile', app: 'bell', title: 'Eslatma', body: `<span class="big num">${USER.reminder ?? "O'chiq"}</span><span class="sm muted">har kuni Telegram botda</span>` })}</div>`
  )
}
const history = () => {
  const s = `<div class="seg"><button data-tab="days" aria-pressed="${tab === 'days'}">Kunlar</button><button data-tab="week" aria-pressed="${tab === 'week'}">Hafta</button></div>`
  if (tab === 'week') {
    const w = last7(TODAY)
    return (
      hd('Tarix') +
      s +
      `<div class="g" style="margin-top:16px">${tile({ app: 'history', title: 'Oxirgi 7 kun', sub: `Norma ${kc(TARGET)} kcal`, body: `<div class="wkb">${bars(w)}</div>` })}${tile(
        {
          app: 'meals',
          title: 'Kunlar',
          bc: 'rows',
          body: [...w]
            .reverse()
            .map(
              (d) =>
                `<button class="row" style="min-height:54px" data-day="${d.iso}"><span>${fdate(d.iso)}</span><b class="num">${kc(d.t.kcal)}</b></button>`,
            )
            .join(''),
        },
      )}</div>`
    )
  }
  const d = day(cur)
  return (
    hd('Tarix') +
    s +
    `<div class="nav"><button class="arr" data-go="-1" aria-label="Oldingi kun" ${cur === FIRST ? 'disabled' : ''}>${icon('chevron-left', 24)}</button>${fdate(cur)}<button class="arr" data-go="1" aria-label="Keyingi kun" ${cur === TODAY ? 'disabled' : ''}>${icon('chevron-right', 24)}</button></div><div class="g">${dayTile(d)}${mealsTile(d)}</div>`
  )
}
const weight = () =>
  hd('Vazn') +
  `<div class="g">${tile({ app: 'weight', title: kg(WEIGHT.at(-1).kg), sub: `${sgn(diff())} kg boshidan`, bc: 'ch', body: `<div data-chart="full" style="height:210px;margin:0 -6px"></div>` })}
  ${tile({ app: 'add', title: 'Bugungi vazn', body: `<div style="display:flex;gap:10px"><input class="fld num" style="min-width:0" inputmode="decimal" placeholder="81,8" aria-label="Vazn (kg)"><button class="btn pri" data-sim="weight">Saqlash</button></div>` })}
  ${tile({
    app: 'weight',
    title: 'Yozuvlar',
    bc: 'rows',
    body: [...WEIGHT]
      .reverse()
      .slice(0, 10)
      .map((p) => `<div class="kv num">${fdate(p.date)}<b>${kg(p.kg)}</b></div>`)
      .join(''),
  })}</div>`
const profile = () =>
  hd('Profil') +
  `<div class="g"><section class="tile me"><span class="big">${USER.name[0]}</span><span><h2>${USER.name}</h2><p class="muted sm">${USER.email}</p><p class="sm" style="font-weight:600;margin-top:4px">Tarif: ${USER.plan}</p></span></section>
  ${tile({ sq: 1, app: 'today', title: 'Norma', body: `<span class="big num">${kc(TARGET)}</span><span class="sm muted" style="flex:1">kcal, ${USER.manual ? "qo'lda" : 'hisoblangan'}</span><button class="lnk" style="min-height:44px;margin-bottom:-12px" data-sim="target">O'zgartirish</button>` })}
  ${tile({ sq: 1, app: 'bell', title: 'Eslatma', body: `<span class="big num">${USER.reminder ?? "O'chiq"}</span><span class="sm muted" style="flex:1">Telegram botda</span><button class="lnk" style="min-height:44px;margin-bottom:-12px" data-sim="reminder">O'zgartirish</button>` })}
  ${tile({
    app: 'profile',
    title: "Tana ma'lumotlari",
    bc: 'rows',
    act: `<button class="act" data-sim="body" aria-label="Tahrirlash">${icon('pencil', 20)}</button>`,
    body: [
      ['Yosh', USER.age],
      ["Bo'y", USER.height + ' sm'],
      ['Vazn', kg(WEIGHT.at(-1).kg)],
      ['Maqsad', GOALS[USER.goal][0]],
    ]
      .map(([a, b]) => `<div class="kv num">${a}<b>${b}</b></div>`)
      .join(''),
  })}
  ${tile({ app: 'ai', title: 'AI limiti', sub: `Bugun ${kc(USER.used)} / ${kc(USER.limit)} token`, body: `<div class="track"><i style="width:${(USER.used / USER.limit) * 100}%"></i></div>` })}
  ${tile({ app: 'security', title: 'Sozlamalar', bc: 'rows', body: `<div style="padding:12px 0">${themeSeg()}</div><button class="kv" data-sim="security">Xavfsizlik${chev}</button><button class="kv" data-sim="android">Android ilova${chev}</button><button class="kv" style="color:var(--danger)" data-sim="logout">Chiqish</button>` })}</div>`
const PAGES = { today: home, history, weight, profile }
const DOCK = [
  ['today', 'Bugun'],
  ['history', 'Tarix'],
  ['add', "Qo'shish"],
  ['weight', 'Vazn'],
  ['profile', 'Profil'],
]
stage.innerHTML = `<div class="sky">${[
  [2260, '--a3'],
  [1980, '--a2'],
  [1560, '--a1'],
  [1080, '--a0'],
]
  .map(([d, c]) => `<i style="--d:${d}px;--c:var(${c})"></i>`)
  .join('')}</div><div class="view"></div><nav class="dock" aria-label="Asosiy menyu"></nav>`
const render = (top = true) => {
  const k = PAGES[page()] ? page() : 'today',
    v = $('.view')
  if (k === 'today') cur = TODAY
  v.innerHTML = PAGES[k]()
  drawCharts()
  $('.dock').innerHTML = DOCK.map(([i, t]) =>
    i === 'add'
      ? `<button data-add>${appIcon(i, 46)}${t}</button>`
      : `<a href="#${i}" ${i === k ? 'aria-current="page"' : ''}>${appIcon(i, 46)}${t}</a>`,
  ).join('')
  if (top) {
    v.scrollTop = 0
    v.classList.remove('open')
    void v.offsetWidth
    v.classList.add('open')
  }
}
const refreshMeal = () => {
  const m = meal(),
    y = $('.sheet')?.scrollTop ?? 0
  const had = !!$('.sheet')
  openSheet(
    `<div class="sh"><div><h2>${mealTitle(m)}</h2><p class="muted num">${TYPES[m.type]}, ${m.time}</p></div>${xBtn}</div>${mealBody(m)}`,
  )
  if (had) {
    $('.sheet').style.animation = $('.scrim').style.animation = 'none'
    $('.sheet').scrollTop = y
  }
}
const mealGone = closeSheet
const addSheet = () =>
  openSheet(
    `<div class="sh"><h2>Ovqat qo'shish</h2>${xBtn}</div><div class="adds"><button data-sim="camera">${icon('camera', 34)}Rasmga olish</button><button data-sim="gallery">${icon('image', 28)}Galereya</button><button data-sim="text">${icon('wand-sparkles', 28)}Matn bilan</button></div>`,
  )
const simRefresh = () => {
    render(false)
    if ($('.sheet') && meal()) refreshMeal()
  },
  simMeal = () => meal(),
  simGone = () => {
    over.innerHTML = ''
    render(false)
  }
const simSaved = () => {
  over.innerHTML = ''
  cur = TODAY
  if (['', 'today'].includes(page())) render(false)
  else location.hash = 'today'
}
addEventListener('hashchange', () => {
  over.innerHTML = ''
  render()
})
phone.addEventListener('click', (e) => {
  if (e.target.closest('.adds')) over.innerHTML = ''
  const g = (a) => e.target.closest(`[data-${a}]`)?.dataset[a]
  if (g('add') !== undefined) return addSheet()
  if (g('meal')) {
    mealId = +g('meal')
    return refreshMeal()
  }
  if (g('go')) {
    cur = shift(cur, +g('go'))
    render(false)
  } else if (g('tab')) {
    tab = g('tab')
    render(false)
  } else if (g('day')) {
    cur = g('day')
    tab = 'days'
    render()
  }
})
render()
const dbg = new URLSearchParams(location.search).get('open')
if (dbg === 'meal') {
  mealId = DAYS[TODAY][1].id
  refreshMeal()
} else if (dbg === 'add') addSheet()

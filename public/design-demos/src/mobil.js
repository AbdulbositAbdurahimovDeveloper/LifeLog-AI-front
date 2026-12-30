/* Created by: Abdulbosit */
const root = $('#root')
root.innerHTML = `<div class="phone"><div class="stage"></div><div class="status"><span>9:41</span><svg width="78" height="14" viewBox="0 0 78 14" fill="currentColor" aria-hidden="true"><rect y="9" width="3.4" height="5" rx="1"/><rect x="5" y="6.4" width="3.4" height="7.6" rx="1"/><rect x="10" y="3.5" width="3.4" height="10.5" rx="1"/><rect x="15" y=".6" width="3.4" height="13.4" rx="1"/><path d="M33 2.6c2.9 0 5.5 1.1 7.5 3l1.3-1.4A12.6 12.6 0 0 0 33 .7a12.6 12.6 0 0 0-8.8 3.5l1.3 1.4a10.7 10.7 0 0 1 7.5-3zm0 4.2c1.7 0 3.3.6 4.5 1.8l1.3-1.4A8.4 8.4 0 0 0 33 4.9a8.4 8.4 0 0 0-5.8 2.3l1.3 1.4A6.5 6.5 0 0 1 33 6.8zm2.8 3.5L33 13.3l-2.8-3a4 4 0 0 1 5.6 0z"/><rect x="49.6" y=".6" width="24" height="12.8" rx="3.8" fill="none" stroke="currentColor" stroke-opacity=".45"/><rect x="51.3" y="2.3" width="18" height="9.4" rx="2.3"/><path d="M75 4.8v4.4c.9-.4 1.5-1.2 1.5-2.2S75.9 5.2 75 4.8z" opacity=".5"/></svg></div><div class="home"></div><div class="over"></div></div><button class="out" data-theme-btn>${icon('moon', 18)}Yorug' / qorong'i</button>`
const phone = $('.phone'),
  stage = $('.stage'),
  over = $('.over')
const framed = new URLSearchParams(location.search).has('ramka')
phone.classList.toggle('framed', framed)
const simHost = phone
const fit = () => {
  phone.style.zoom = innerWidth > 500 ? Math.min(1, (innerHeight - 44) / 866) : 1
}
fit()
addEventListener('resize', fit)
let cur = TODAY,
  mealId = 0
const meal = () => DAYS[cur].find((m) => m.id === mealId)
const openSheet = (h) => {
  over.innerHTML = `<div class="scrim" data-close></div><div class="sheet" role="dialog" aria-modal="true"><i class="grab"></i>${h}</div>`
}
const closeSheet = () => {
  if (over.innerHTML) {
    over.innerHTML = ''
    render(false)
  }
}
const xBtn = `<button class="x" data-close aria-label="Yopish">${icon('x', 18)}</button>`
const mealBody = (m) => {
  const t = sum(m.items)
  return `${photoHtml(m)}
  <div class="tot num"><div><b id="tk">${kc(t.kcal)}</b><span>kcal</span></div><div><b id="tp">${gr(t.p)}</b><span>Oqsil</span></div><div><b id="tf">${gr(t.fat)}</b><span>Yog'</span></div><div><b id="tc">${gr(t.c)}</b><span>Uglevod</span></div></div>
  ${m.items.map((x, i) => `<div class="it num"><span>${esc(F[x.f][0])}</span><span class="gw"><input class="fld num" type="number" inputmode="numeric" value="${x.g}" data-g="${i}" aria-label="${esc(F[x.f][0])}, gramm"><i>g</i></span><b data-k="${i}">${kc((F[x.f][1] * x.g) / 100)}</b><button class="del" data-del="${i}" aria-label="${esc(F[x.f][0])}ni o'chirish">${icon('trash-2', 19)}</button></div>`).join('')}
  <button class="lnk" data-sim="additem">${icon('plus', 20)}Mahsulot qo'shish</button>
  <div class="types">${Object.entries(TYPES)
    .map(([k, v]) => `<button data-type="${k}" aria-pressed="${m.type === k}">${v}</button>`)
    .join('')}</div>${delBtn}`
}
const themeSeg = () => {
  const d = document.documentElement.dataset.theme === 'dark'
  return `<div class="seg"><button data-set="light" aria-pressed="${!d}">Yorug'</button><button data-set="dark" aria-pressed="${d}">Qorong'i</button></div>`
}
const chev = icon('chevron-right', 18)
const page = () => location.hash.slice(1)
phone.addEventListener('click', (e) => {
  const g = (a) => e.target.closest(`[data-${a}]`)?.dataset[a]
  if (g('close') !== undefined) return closeSheet()
  if (g('set')) {
    document.documentElement.dataset.theme = g('set')
    return render(false)
  }
  if (g('type')) {
    meal().type = g('type')
    return refreshMeal()
  }
  if (g('del') !== undefined) {
    const m = meal()
    m.items.splice(+g('del'), 1)
    if (m.items.length) return refreshMeal()
    DAYS[cur] = DAYS[cur].filter((x) => x !== m)
    mealGone()
  }
})
phone.addEventListener('input', (e) => {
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
})
document.addEventListener('keydown', (e) => e.key === 'Escape' && closeSheet())

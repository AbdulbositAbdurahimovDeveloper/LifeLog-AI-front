// Created by: Abdulbosit
import { ChevronLeft, Monitor, Smartphone } from 'lucide-react'
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import s from './Designs.module.css'

type Device = 'web' | 'mobil'

const DESIGNS = [
  {
    id: 'hozirgi',
    name: 'Hozirgi',
    hint: "Ilovaning hozirgi ko'rinishi.",
    src: { web: '/designs-current.html', mobil: '/designs-current.html' },
  },
  {
    id: 'plitkalar',
    name: 'Plitkalar',
    hint: 'Hamma narsa bosh sahifada, plitkalarda.',
    src: { web: '/design-demos/plitkalar-web.html', mobil: '/design-demos/plitkalar-mobil.html' },
  },
  {
    id: 'bir-oyna',
    name: 'Bir oyna',
    hint: 'Kun, kalendar va ovqat yonma-yon.',
    src: { web: '/design-demos/bir-oyna-web.html', mobil: '/design-demos/bir-oyna-mobil.html' },
  },
] as const

// Telefon (yotqizilgani ham): unga faqat mobil ko'rinish chiqadi
const PHONE = '(max-width: 767px), (pointer: coarse) and (max-height: 500px)'

function useIsPhone(): boolean {
  return useSyncExternalStore(
    (cb) => {
      const q = window.matchMedia(PHONE)
      q.addEventListener('change', cb)
      return () => q.removeEventListener('change', cb)
    },
    () => window.matchMedia(PHONE).matches,
  )
}

type Option<T extends string> = { value: T; label: ReactNode }

function Segment<T extends string>(props: {
  label: string
  options: Option<T>[]
  value: T
  onChange: (v: T) => void
  className?: string
}) {
  return (
    <div className={`${s.segment} ${props.className ?? ''}`} role="group" aria-label={props.label}>
      {props.options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={o.value === props.value}
          onClick={() => props.onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

// Kompyuter maketi shundan tor joyda buziladi: oyna tor bo'lsa, maket kichraytirib ko'rsatiladi
const WEB_MIN = 1180
// iPhone ekrani (393x852) va uning atrofidagi ramka
const BEZEL = 14
const IPHONE = { width: 393 + BEZEL * 2, height: 852 + BEZEL * 2 }
const PHONE_MARGIN = 32

/** Kompyuterda: web ko'rinish butun joyni egallaydi, mobil ko'rinish iPhone ichida turadi. */
function Stage({ device, children }: { device: Device; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState({ width: WEB_MIN, height: 800 })
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(() => setBox({ width: el.clientWidth, height: el.clientHeight }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const scale =
    device === 'web'
      ? Math.min(1, box.width / WEB_MIN)
      : Math.min(1, (box.height - PHONE_MARGIN) / IPHONE.height)
  return (
    <div ref={ref} className={s.stage}>
      {device === 'web' ? (
        <div
          className={s.web}
          style={{ width: box.width / scale, height: box.height / scale, scale: String(scale) }}
        >
          {children}
        </div>
      ) : (
        <div className={s.iphone} style={{ ...IPHONE, padding: BEZEL, scale: String(scale) }}>
          <span className={`${s.button} ${s.action}`} />
          <span className={`${s.button} ${s.volumeUp}`} />
          <span className={`${s.button} ${s.volumeDown}`} />
          <span className={`${s.button} ${s.power}`} />
          <div className={s.screen}>
            {children}
            <span className={s.island} />
          </div>
        </div>
      )}
    </div>
  )
}

/** Uchta dizaynni solishtirish sahifasi. Hammasi namuna ma'lumot bilan, kirish shart emas. */
export function DesignsPage() {
  const isPhone = useIsPhone()
  const [params, setParams] = useSearchParams()
  const { state } = useLocation() as { state: { from?: string } | null }
  const design = DESIGNS.find((d) => d.id === params.get('dizayn')) ?? DESIGNS[0]
  const device: Device = isPhone || params.get('korinish') === 'mobil' ? 'mobil' : 'web'
  const [theme] = useState(() => document.documentElement.dataset.theme ?? 'light')

  const set = (key: string, value: string) =>
    setParams(
      (p) => {
        p.set(key, value)
        return p
      },
      { replace: true, state },
    )

  const frame = (
    <iframe
      key={`${design.id}-${device}`}
      className={s.frame}
      src={`${design.src[device]}?theme=${theme}${device === 'mobil' && !isPhone ? '&ramka' : ''}`}
      title={`${design.name} dizayni, ${device} ko'rinish`}
    />
  )

  return (
    <div className={s.page}>
      <header className={s.head}>
        {/* history.back() emas: maket ichida bosilgan sahifalar ham brauzer tarixiga tushadi */}
        <Link to={state?.from ?? '/'} className={s.back} aria-label="Orqaga">
          <ChevronLeft size={24} aria-hidden /> <span>Orqaga</span>
        </Link>
        <Segment
          label="Dizayn"
          className={s.designs}
          value={design.id}
          onChange={(v) => set('dizayn', v)}
          options={DESIGNS.map((d) => ({ value: d.id, label: d.name }))}
        />
        {!isPhone && (
          <Segment
            label="Qurilma"
            className={s.devices}
            value={device}
            onChange={(v) => set('korinish', v)}
            options={[
              {
                value: 'web',
                label: (
                  <>
                    <Monitor size={18} aria-hidden /> Web
                  </>
                ),
              },
              {
                value: 'mobil',
                label: (
                  <>
                    <Smartphone size={18} aria-hidden /> Mobil
                  </>
                ),
              },
            ]}
          />
        )}
        <p className={`${s.hint} t-footnote muted`}>
          <span>{design.hint}</span> Ma'lumotlar namuna, bemalol bosib ko'ring.
        </p>
      </header>
      {isPhone ? <div className={s.full}>{frame}</div> : <Stage device={device}>{frame}</Stage>}
    </div>
  )
}

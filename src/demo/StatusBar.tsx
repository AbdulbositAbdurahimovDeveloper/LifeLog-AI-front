// Created by: Abdulbosit
import s from './StatusBar.module.css'

/** iPhone ramkasidagi holat qatori: soat, aloqa, batareya va pastdagi uy chizig'i. */
export function StatusBar() {
  return (
    <div className={s.root} aria-hidden>
      <div className={s.bar}>
        <span className="num">9:41</span>
        <svg width="78" height="14" viewBox="0 0 78 14" fill="currentColor">
          <rect x="0" y="9" width="3.4" height="5" rx="1" />
          <rect x="5" y="6.4" width="3.4" height="7.6" rx="1" />
          <rect x="10" y="3.5" width="3.4" height="10.5" rx="1" />
          <rect x="15" y="0.6" width="3.4" height="13.4" rx="1" />
          <path d="M33 2.6c2.9 0 5.5 1.1 7.5 3l1.3-1.4A12.6 12.6 0 0 0 33 .7a12.6 12.6 0 0 0-8.8 3.5l1.3 1.4a10.7 10.7 0 0 1 7.5-3zm0 4.2c1.7 0 3.3.6 4.5 1.8l1.3-1.4A8.4 8.4 0 0 0 33 4.9a8.4 8.4 0 0 0-5.8 2.3l1.3 1.4A6.5 6.5 0 0 1 33 6.8zm2.8 3.5L33 13.3l-2.8-3a4 4 0 0 1 5.6 0z" />
          <rect
            x="49.6"
            y=".6"
            width="24"
            height="12.8"
            rx="3.8"
            fill="none"
            stroke="currentColor"
            strokeOpacity=".45"
          />
          <rect x="51.3" y="2.3" width="18" height="9.4" rx="2.3" />
          <path d="M75 4.8v4.4c.9-.4 1.5-1.2 1.5-2.2S75.9 5.2 75 4.8z" opacity=".5" />
        </svg>
      </div>
      <span className={s.home} />
    </div>
  )
}

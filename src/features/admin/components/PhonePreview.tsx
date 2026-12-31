// Created by: Abdulbosit
import s from './PhonePreview.module.css'

/** Xabar telefonning qulflangan ekranida taxminan shunday ko'rinadi. */
export function PhonePreview({ title, body }: { title: string; body: string }) {
  return (
    <figure className={s.phone} aria-label="Telefondagi ko'rinish namunasi">
      <figcaption className="t-caption muted center-text">Telefonda shunday ko'rinadi</figcaption>
      <div className={s.push}>
        <img src="/apple-touch-icon.png" alt="" width={38} height={38} className={s.icon} />
        <div className={s.text}>
          <span className={s.head}>
            <b className={s.title}>{title || 'Sarlavha'}</b>
            <span className="t-footnote muted">hozir</span>
          </span>
          <span className={`${s.body} t-subhead`}>{body || 'Xabar matni shu yerda chiqadi'}</span>
        </div>
      </div>
    </figure>
  )
}

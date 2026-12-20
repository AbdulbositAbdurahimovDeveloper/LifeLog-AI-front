// Created by: Abdulbosit
import { previewUrl } from '@/shared/lib/preview'
import { Skeleton } from '@/shared/ui'
import s from './AnalyzingView.module.css'

/** AI tahlil paytida: yuborilgan rasm (yoki matn) ustida "tahlil qilyapti" ko'rinadi. */
export function AnalyzingView({ files, text }: { files: File[]; text: string }) {
  const first = files[0]
  return (
    <div className="stack-sm" aria-live="polite">
      {first ? (
        <div className={s.photo}>
          <img src={previewUrl(first)} alt="" className={s.img} />
          <div className={s.scan} aria-hidden />
          <div className={s.badge}>
            <span className={s.dot} aria-hidden />
            AI tahlil qilyapti…
          </div>
          {files.length > 1 && (
            <span className={`${s.more} t-footnote`}>+{files.length - 1} rasm</span>
          )}
        </div>
      ) : (
        <div className={s.textCard}>
          <p className="t-caption muted">Siz yozdingiz</p>
          <p className="t-headline">{text}</p>
          <div className={s.badgeInline}>
            <span className={s.dot} aria-hidden />
            AI tahlil qilyapti…
          </div>
        </div>
      )}
      <Skeleton height={64} />
      <Skeleton height={64} />
    </div>
  )
}

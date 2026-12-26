// Created by: Abdulbosit
import { Link } from 'react-router-dom'
import { Button, ThemeToggle } from '@/shared/ui'
import { AiQuestionMock } from './landing/AiQuestionMock'
import { FinalCta } from './landing/FinalCta'
import { Hero } from './landing/Hero'
import { Steps } from './landing/Steps'
import s from './landing/landing.module.css'

export function LandingPage() {
  return (
    <>
      <nav className={s.nav} aria-label="Bosh menyu">
        <div className={`${s.wrap} ${s.navRow}`}>
          <Link to="/" className={s.brand}>
            <span className={s.dot} aria-hidden />
            LifeLogAI
          </Link>
          <div className={s.navActions}>
            <a href="#qanday">
              <Button variant="text" size="sm">
                Qanday ishlaydi
              </Button>
            </a>
            <Link to="/login">
              <Button size="sm">Kirish</Button>
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </nav>
      <Hero />
      <Steps />
      <AiQuestionMock />
      <FinalCta />
      <footer className={`${s.footer} t-footnote`}>
        LifeLogAI · Kaloriya AI · <Link to="/android">Android ilova</Link>
      </footer>
    </>
  )
}

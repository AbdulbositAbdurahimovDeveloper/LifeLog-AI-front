// Created by: Abdulbosit
import './sandbox' // birinchi turishi shart: qolgan modullar almashtirilgan localStorage va fetch bilan ishlaydi
import '@fontsource-variable/inter'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import { Providers } from '@/app/providers'
import { initTheme } from '@/shared/lib/theme'
import '@/styles/tokens.css'
import '@/styles/base.css'
import { demoRouter } from './router'
import { StatusBar } from './StatusBar'

initTheme()
// Kompyuterdagi iPhone ramkasi ichida: tepada kamera orolchasi, pastda uy chizig'i uchun joy
const inPhoneFrame = new URLSearchParams(location.search).has('ramka')
document.documentElement.classList.toggle('iphone-frame', inPhoneFrame)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Providers>
      <RouterProvider router={demoRouter} />
      {inPhoneFrame && <StatusBar />}
    </Providers>
  </StrictMode>,
)

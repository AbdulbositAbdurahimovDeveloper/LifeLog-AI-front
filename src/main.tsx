// Created by: Abdulbosit
import '@fontsource-variable/inter'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import { Providers } from '@/app/providers'
import { router } from '@/app/router'
import { initMiniApp } from '@/features/auth/telegramWebApp'
import { initTheme } from '@/shared/lib/theme'
import '@/styles/tokens.css'
import '@/styles/base.css'

initTheme()
initMiniApp()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Providers>
      <RouterProvider router={router} />
    </Providers>
  </StrictMode>,
)

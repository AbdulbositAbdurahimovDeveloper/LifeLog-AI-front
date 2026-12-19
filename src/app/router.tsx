// Created by: Abdulbosit
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { HistoryPage } from '@/pages/History'
import { LandingPage } from '@/pages/Landing'
import { LoginPage } from '@/pages/Login'
import { ProfilePage } from '@/pages/Profile'
import { SecurityPage } from '@/pages/Security'
import { TodayPage } from '@/pages/Today'
import { WeightPage } from '@/pages/Weight'
import { AppShell } from './AppShell'
import { RedirectIfAuthed } from './RedirectIfAuthed'
import { RequireAdmin } from './RequireAdmin'
import { RequireAuth } from './RequireAuth'

export const router = createBrowserRouter([
  {
    path: '/',
    element: (
      <RedirectIfAuthed>
        <LandingPage />
      </RedirectIfAuthed>
    ),
  },
  {
    path: '/kirish',
    element: (
      <RedirectIfAuthed>
        <LoginPage />
      </RedirectIfAuthed>
    ),
  },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <AppShell />,
        children: [
          { path: '/bugun', element: <TodayPage /> },
          { path: '/tarix', element: <HistoryPage /> },
          { path: '/vazn', element: <WeightPage /> },
          { path: '/profil', element: <ProfilePage /> },
          { path: '/profil/xavfsizlik', element: <SecurityPage /> },
          {
            element: <RequireAdmin />,
            children: [
              { path: '/admin', element: <Navigate to="/admin/odamlar" replace /> },
              {
                path: '/admin/odamlar',
                lazy: () =>
                  import('@/pages/AdminUsers').then((m) => ({ Component: m.AdminUsersPage })),
              },
              {
                path: '/admin/statistika',
                lazy: () =>
                  import('@/pages/AdminStats').then((m) => ({ Component: m.AdminStatsPage })),
              },
              {
                path: '/admin/ai',
                lazy: () => import('@/pages/AdminAi').then((m) => ({ Component: m.AdminAiPage })),
              },
            ],
          },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
])

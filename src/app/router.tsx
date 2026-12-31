// Created by: Abdulbosit
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AndroidPage } from '@/pages/Android'
import { HistoryPage } from '@/pages/History'
import { LandingPage } from '@/pages/Landing'
import { LoginPage } from '@/pages/Login'
import { NotificationsPage } from '@/pages/Notifications'
import { ProfilePage } from '@/pages/Profile'
import { SecurityPage } from '@/pages/Security'
import { TodayPage } from '@/pages/Today'
import { VerifyEmailPage } from '@/pages/VerifyEmail'
import { WeightPage } from '@/pages/Weight'
import { AppShell } from './AppShell'
import { RedirectIfAuthed } from './RedirectIfAuthed'
import { RequireAdmin } from './RequireAdmin'
import { RequireAuth } from './RequireAuth'

const LEGACY_PATHS: Record<string, string> = {
  '/kirish': '/login',
  '/bugun': '/today',
  '/tarix': '/history',
  '/vazn': '/weight',
  '/profil': '/profile',
  '/profil/xavfsizlik': '/profile/security',
  '/admin/odamlar': '/admin/users',
  '/admin/statistika': '/admin/stats',
}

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
    path: '/login',
    element: (
      <RedirectIfAuthed>
        <LoginPage />
      </RedirectIfAuthed>
    ),
  },
  { path: '/android', element: <AndroidPage /> },
  // Dizaynlarni solishtirish: hammaga ochiq, faqat namuna ma'lumot
  {
    path: '/designs',
    lazy: () => import('@/pages/Designs').then((m) => ({ Component: m.DesignsPage })),
  },
  // Xatdagi havola: kirgan odamga ham ochiladi, yangi seans eskisining o'rniga yoziladi
  { path: '/verify-email', element: <VerifyEmailPage /> },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <AppShell />,
        children: [
          { path: '/today', element: <TodayPage /> },
          { path: '/history', element: <HistoryPage /> },
          { path: '/weight', element: <WeightPage /> },
          { path: '/notifications', element: <NotificationsPage /> },
          { path: '/profile', element: <ProfilePage /> },
          { path: '/profile/security', element: <SecurityPage /> },
          {
            element: <RequireAdmin />,
            children: [
              { path: '/admin', element: <Navigate to="/admin/users" replace /> },
              {
                path: '/admin/users',
                lazy: () =>
                  import('@/pages/AdminUsers').then((m) => ({ Component: m.AdminUsersPage })),
              },
              {
                path: '/admin/users/:id',
                lazy: () =>
                  import('@/pages/AdminUserDetail').then((m) => ({
                    Component: m.AdminUserDetailPage,
                  })),
              },
              {
                path: '/admin/stats',
                lazy: () =>
                  import('@/pages/AdminStats').then((m) => ({ Component: m.AdminStatsPage })),
              },
              {
                path: '/admin/ai',
                lazy: () => import('@/pages/AdminAi').then((m) => ({ Component: m.AdminAiPage })),
              },
              {
                path: '/admin/notifications',
                lazy: () =>
                  import('@/pages/AdminNotifications').then((m) => ({
                    Component: m.AdminNotificationsPage,
                  })),
              },
              {
                path: '/admin/journal',
                lazy: () =>
                  import('@/pages/AdminJournal').then((m) => ({ Component: m.AdminJournalPage })),
              },
            ],
          },
        ],
      },
    ],
  },
  // Eski (o'zbekcha) manzillar: saqlab qo'yilgan havolalar ishlashda davom etadi
  ...Object.entries(LEGACY_PATHS).map(([from, to]) => ({
    path: from,
    element: <Navigate to={to} replace />,
  })),
  { path: '*', element: <Navigate to="/" replace /> },
])

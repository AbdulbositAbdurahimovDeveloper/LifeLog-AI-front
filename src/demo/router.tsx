// Created by: Abdulbosit
import { createMemoryRouter, Navigate } from 'react-router-dom'
import { AppShell } from '@/app/AppShell'
import { RequireAuth } from '@/app/RequireAuth'
import { AndroidPage } from '@/pages/Android'
import { HistoryPage } from '@/pages/History'
import { NotificationsPage } from '@/pages/Notifications'
import { ProfilePage } from '@/pages/Profile'
import { SecurityPage } from '@/pages/Security'
import { TodayPage } from '@/pages/Today'
import { WeightPage } from '@/pages/Weight'
import { DemoSignedOut } from './DemoSignedOut'

/** Manzil brauzer qatorida o'zgarmaydi: namuna /designs ichidagi iframe'da ochiladi. */
export const demoRouter = createMemoryRouter(
  [
    { path: '/login', element: <DemoSignedOut /> },
    { path: '/android', element: <AndroidPage /> },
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
          ],
        },
      ],
    },
    // Namuna o'zi /designs ichida turibdi: Profildagi havola uni qayta ochmaydi
    { path: '/designs', element: <Navigate to="/profile" replace /> },
    { path: '*', element: <Navigate to="/today" replace /> },
  ],
  { initialEntries: ['/today'] },
)

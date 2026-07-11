import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { TooltipProvider } from '@/components/ui/primitives'
import { Toaster } from '@/components/ui/toast'
import { useAuthStore } from '@/store/useAuthStore'
import { LandingPage } from '@/features/marketing/LandingPage'
import { LoginPage } from '@/features/auth/LoginPage'
import { SignUpPage } from '@/features/auth/SignUpPage'
import { ForgotPasswordPage } from '@/features/auth/ForgotPasswordPage'
import { DashboardPage } from '@/features/dashboard/DashboardPage'
import { EditorPage } from '@/features/editor/EditorPage'
import type { ReactElement } from 'react'

function RequireAuth({ children }: { children: ReactElement }) {
  const user = useAuthStore((s) => s.user)
  const location = useLocation()
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />
  return children
}

function RedirectIfAuthed({ children }: { children: ReactElement }) {
  const user = useAuthStore((s) => s.user)
  if (user) return <Navigate to="/dashboard" replace />
  return children
}

export default function App() {
  return (
    <TooltipProvider delayDuration={200}>
      {/*
        NOTE: we intentionally do NOT wrap <Routes> in <AnimatePresence mode="wait">.
        Several routed pages (the editor, auth, dashboard) contain their own nested
        <AnimatePresence> blocks. With mode="wait" the parent waits for the outgoing
        route's exit animation to finish before mounting the next one, but nested
        AnimatePresence exits don't reliably report completion — so the next route
        never mounted and the screen went blank until a manual refresh. Each page
        keeps its own enter animation, which needs no coordinating parent.
      */}
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route
          path="/login"
          element={
            <RedirectIfAuthed>
              <LoginPage />
            </RedirectIfAuthed>
          }
        />
        <Route
          path="/signup"
          element={
            <RedirectIfAuthed>
              <SignUpPage />
            </RedirectIfAuthed>
          }
        />
        <Route path="/forgot" element={<ForgotPasswordPage />} />
        <Route
          path="/dashboard"
          element={
            <RequireAuth>
              <DashboardPage />
            </RequireAuth>
          }
        />
        <Route
          path="/editor/:canvasId"
          element={
            <RequireAuth>
              <EditorPage />
            </RequireAuth>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toaster />
    </TooltipProvider>
  )
}

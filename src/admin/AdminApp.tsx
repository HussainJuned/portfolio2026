import type { ReactNode } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router'
import { useContent } from '../content/contentContext'
import { AdminLayout } from './AdminLayout'
import { AuthProvider } from './AuthProvider'
import { useAuth } from './authContext'
import { AccountPage } from './pages/AccountPage'
import { ContactPage } from './pages/ContactPage'
import { ExperiencePage } from './pages/ExperiencePage'
import { LoginPage } from './pages/LoginPage'
import { ProfilePage } from './pages/ProfilePage'
import { ProjectEditPage } from './pages/ProjectEditPage'
import { ProjectsPage } from './pages/ProjectsPage'
import { SkillsPage } from './pages/SkillsPage'
import { ThemePage } from './pages/ThemePage'

function CenteredMessage({ children }: { children: ReactNode }) {
  return (
    <div className="bg-background text-muted grid min-h-screen place-items-center p-6 text-center font-sans">
      <div className="max-w-md">{children}</div>
    </div>
  )
}

/**
 * Admin pages need a session and the live content. Forms start from the content, so editing
 * cached or default text and saving it could overwrite newer data; wait for the API instead.
 */
function RequireSession({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const { loading, loadFailed } = useContent()
  const location = useLocation()

  if (user === undefined || loading)
    return <CenteredMessage>Loading…</CenteredMessage>
  if (user === null)
    return (
      <Navigate to="/admin/login" replace state={{ from: location.pathname }} />
    )
  if (loadFailed) {
    return (
      <CenteredMessage>
        <p className="text-foreground mb-2 font-semibold">
          Couldn't load the site content.
        </p>
        <p>
          The API isn't responding. Check that the server is running, then
          reload this page.
        </p>
      </CenteredMessage>
    )
  }
  return children
}

/** Routes under /admin. Loaded lazily from App.tsx. */
export default function AdminApp() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="login" element={<LoginPage />} />
        <Route
          element={
            <RequireSession>
              <AdminLayout />
            </RequireSession>
          }
        >
          <Route index element={<ProfilePage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="experience" element={<ExperiencePage />} />
          <Route path="skills" element={<SkillsPage />} />
          <Route path="projects" element={<ProjectsPage />} />
          <Route path="projects/new" element={<ProjectEditPage />} />
          <Route path="projects/:id" element={<ProjectEditPage />} />
          <Route path="theme" element={<ThemePage />} />
          <Route path="account" element={<AccountPage />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
      </Routes>
    </AuthProvider>
  )
}

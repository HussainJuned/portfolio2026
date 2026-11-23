import { lazy, Suspense } from 'react'
import { createBrowserRouter, RouterProvider } from 'react-router'
import { SiteLayout } from './components/SiteLayout'
import { ContentProvider } from './content/ContentProvider'
import { HomePage } from './pages/HomePage'
import { NotFoundPage } from './pages/NotFoundPage'
import { ThemeProvider } from './theme/ThemeProvider'

// Visitors never need the admin code, so it's split into its own bundle.
const AdminApp = lazy(() => import('./admin/AdminApp'))
// The details page pulls in the Markdown renderer, which the home page doesn't need.
const ProjectPage = lazy(() =>
  import('./pages/ProjectPage').then((m) => ({ default: m.ProjectPage })),
)

// A data router (rather than <BrowserRouter>) so the admin can block navigation
// away from unsaved changes.
const router = createBrowserRouter([
  {
    element: <SiteLayout />,
    children: [
      { index: true, element: <HomePage /> },
      {
        path: 'projects/:slug',
        element: (
          <Suspense fallback={null}>
            <ProjectPage />
          </Suspense>
        ),
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  {
    path: 'admin/*',
    element: (
      <Suspense fallback={null}>
        <AdminApp />
      </Suspense>
    ),
  },
])

function App() {
  return (
    <ContentProvider>
      <ThemeProvider>
        <RouterProvider router={router} />
      </ThemeProvider>
    </ContentProvider>
  )
}

export default App

import { Outlet } from 'react-router'
import { Footer } from './Footer'
import { Navbar } from './Navbar'

/** Shared shell for the public pages. */
export function SiteLayout() {
  return (
    <div className="bg-background text-foreground flex min-h-screen flex-col font-sans">
      <Navbar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-6">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}

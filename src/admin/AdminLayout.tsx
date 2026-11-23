import {
  FiBriefcase,
  FiClock,
  FiDroplet,
  FiExternalLink,
  FiLayers,
  FiLogOut,
  FiMail,
  FiUser,
  FiUserCheck,
} from 'react-icons/fi'
import { Link, NavLink, Outlet } from 'react-router'
import { ThemeToggleButton } from '../components/ThemeToggleButton'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { useAuth } from './authContext'

const sections = [
  { to: '/admin', label: 'Profile', icon: FiUser, end: true },
  { to: '/admin/contact', label: 'Contact & socials', icon: FiMail },
  { to: '/admin/experience', label: 'Experience', icon: FiClock },
  { to: '/admin/skills', label: 'Skills', icon: FiLayers },
  { to: '/admin/projects', label: 'Projects', icon: FiBriefcase },
  { to: '/admin/theme', label: 'Theme', icon: FiDroplet },
  { to: '/admin/account', label: 'Account', icon: FiUserCheck },
]

/** Sidebar (top bar on small screens) plus the current admin page. */
export function AdminLayout() {
  const { user, logout } = useAuth()
  useDocumentTitle('Admin')

  return (
    <div className="bg-background text-foreground min-h-screen font-sans md:flex">
      <aside className="border-border bg-surface flex flex-col gap-4 border-b p-4 md:sticky md:top-0 md:h-screen md:w-64 md:shrink-0 md:border-r md:border-b-0 md:p-6">
        <div className="flex items-center justify-between gap-3">
          <Link to="/admin" className="font-display text-xl font-bold">
            Admin<span className="text-accent">.</span>
          </Link>
          <ThemeToggleButton />
        </div>
        <nav aria-label="Admin sections">
          <ul className="flex gap-1 overflow-x-auto md:flex-col">
            {sections.map(({ to, label, icon: Icon, end }) => (
              <li key={to} className="shrink-0">
                <NavLink
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold whitespace-nowrap transition-colors ${
                      isActive
                        ? 'bg-accent text-background'
                        : 'text-muted hover:text-accent'
                    }`
                  }
                >
                  <Icon size={16} aria-hidden="true" />
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="border-border flex flex-wrap gap-x-4 gap-y-1 border-t pt-4 text-sm md:mt-auto md:flex-col">
          <a
            href="/"
            target="_blank"
            rel="noopener"
            className="text-muted hover:text-accent inline-flex items-center gap-2 py-1.5 font-semibold"
          >
            <FiExternalLink size={16} aria-hidden="true" /> View site
          </a>
          <button
            type="button"
            onClick={logout}
            className="text-muted hover:text-accent inline-flex cursor-pointer items-center gap-2 py-1.5 font-semibold"
          >
            <FiLogOut size={16} aria-hidden="true" /> Log out {user?.username}
          </button>
        </div>
      </aside>
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 md:px-10 md:py-12">
        <Outlet />
      </main>
    </div>
  )
}

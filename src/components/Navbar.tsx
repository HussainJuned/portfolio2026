import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { FiMenu, FiX } from 'react-icons/fi'
import { useContent } from '../content/contentContext'
import { ThemeToggleButton } from './ThemeToggleButton'

/** Section links; each hash must match a section `id` on the home page. */
const allLinks = [
  { label: 'Projects', hash: '#projects' },
  { label: 'About', hash: '#about' },
  { label: 'Skills', hash: '#skills' },
  { label: 'Experience', hash: '#experience' },
  { label: 'Contact', hash: '#contact' },
]

/**
 * Sticky top bar with the site name, section links and theme toggle. On small screens the links
 * fold into a menu button; the menu closes on a link tap, Escape, or a page change.
 */
export function Navbar() {
  const { profile, experience, skills, projects } = useContent().content
  const { brand } = profile
  // Only sections that are on the page (each hides itself when it has nothing to show).
  const navLinks = allLinks.filter(
    (l) =>
      !(l.hash === '#experience' && experience.length === 0) &&
      !(l.hash === '#skills' && skills.length === 0) &&
      !(l.hash === '#projects' && projects.length === 0),
  )
  const location = useLocation()
  const here = location.pathname + location.hash
  // The menu remembers the address it was opened at, so navigating (a tapped link, the browser's
  // back button) closes it without an effect.
  const [openAt, setOpenAt] = useState<string | null>(null)
  const open = openAt === here
  const setOpen = (value: boolean | ((was: boolean) => boolean)) =>
    setOpenAt((value instanceof Function ? value(open) : value) ? here : null)

  // Escape closes it; growing past the md breakpoint does too (the links are then in the bar).
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpenAt(null)
    const wide = window.matchMedia('(min-width: 768px)')
    const onWide = () => wide.matches && setOpenAt(null)
    document.addEventListener('keydown', onKey)
    wide.addEventListener('change', onWide)
    return () => {
      document.removeEventListener('keydown', onKey)
      wide.removeEventListener('change', onWide)
    }
  }, [open])

  return (
    <header className="border-border bg-background/90 sticky top-0 z-10 border-b backdrop-blur">
      <nav className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-6 py-3">
        <Link
          to={{ pathname: '/', hash: '#top' }}
          className="font-display text-xl font-bold"
        >
          {brand}
          <span className="text-accent">.</span>
        </Link>

        {/* Wide screens: the links in the bar */}
        <ul className="hidden items-center gap-x-5 text-[15px] font-semibold md:flex">
          {navLinks.map((link) => (
            <li key={link.hash}>
              <Link
                to={{ pathname: '/', hash: link.hash }}
                className="text-muted hover:text-accent py-2 transition-colors"
              >
                {link.label}
              </Link>
            </li>
          ))}
          <li>
            <ThemeToggleButton />
          </li>
        </ul>

        {/* Small screens: theme toggle + menu button */}
        <div className="flex items-center gap-1 md:hidden">
          <ThemeToggleButton />
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="hover:text-accent inline-flex size-11 items-center justify-center rounded-lg transition-colors"
          >
            {open ? (
              <FiX size={22} aria-hidden="true" />
            ) : (
              <FiMenu size={22} aria-hidden="true" />
            )}
          </button>
        </div>
      </nav>

      {/* Small screens: the links as a list under the bar */}
      {open && (
        <ul
          id="mobile-menu"
          className="border-border mx-auto max-w-5xl border-t px-6 py-2 text-base font-semibold md:hidden"
        >
          {navLinks.map((link) => (
            <li key={link.hash}>
              <Link
                to={{ pathname: '/', hash: link.hash }}
                onClick={() => setOpen(false)}
                className="text-muted hover:text-accent block py-3 transition-colors"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </header>
  )
}

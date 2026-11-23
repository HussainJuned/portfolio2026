import {
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react'
import { useContent } from '../content/contentContext'
import { getPreset, presetCss } from './presets'
import { ThemeContext } from './themeContext'

const STORAGE_KEY = 'theme'
const darkQuery = '(prefers-color-scheme: dark)'

function readSavedChoice(): 'light' | 'dark' | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved === 'light' || saved === 'dark' ? saved : null
  } catch {
    return null
  }
}

function subscribeToSystemTheme(onChange: () => void) {
  const mq = window.matchMedia(darkQuery)
  mq.addEventListener('change', onChange)
  return () => mq.removeEventListener('change', onChange)
}

/**
 * Light/dark mode and the colour preset for the whole site.
 *
 * Tailwind's `dark:` classes are enabled by a `dark` class on <html> (see the custom variant
 * in index.css). A visitor's own toggle wins; otherwise the admin's default mode applies,
 * where "system" follows the OS setting.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const { theme } = useContent().content
  const [choice, setChoice] = useState(readSavedChoice)
  const systemDark = useSyncExternalStore(
    subscribeToSystemTheme,
    () => window.matchMedia(darkQuery).matches,
  )

  const isDark =
    choice !== null
      ? choice === 'dark'
      : theme.defaultMode === 'system'
        ? systemDark
        : theme.defaultMode === 'dark'

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark)
  }, [isDark])

  const value = useMemo(
    () => ({
      isDark,
      toggleTheme: () => {
        const next = isDark ? 'light' : 'dark'
        setChoice(next)
        try {
          localStorage.setItem(STORAGE_KEY, next)
        } catch {
          // Not saved; the toggle still works for this visit.
        }
      },
    }),
    [isDark],
  )

  return (
    <ThemeContext value={value}>
      <style>{presetCss(getPreset(theme.preset))}</style>
      {children}
    </ThemeContext>
  )
}

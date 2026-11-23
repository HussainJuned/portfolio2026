import { FiMoon, FiSun } from 'react-icons/fi'
import { useTheme } from '../theme/themeContext'

/** Icon button that switches the site between light and dark mode. */
export function ThemeToggleButton() {
  const { isDark, toggleTheme } = useTheme()
  const label = isDark ? 'Switch to light mode' : 'Switch to dark mode'

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className="border-border bg-surface text-foreground hover:bg-background inline-flex size-11 cursor-pointer items-center justify-center rounded-lg border transition-colors"
    >
      {isDark ? (
        <FiSun size={18} aria-hidden="true" />
      ) : (
        <FiMoon size={18} aria-hidden="true" />
      )}
    </button>
  )
}

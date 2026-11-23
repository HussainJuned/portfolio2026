import { useCallback, useEffect, useRef } from 'react'
import { useBlocker } from 'react-router'

/**
 * Warns before leaving a form with unsaved changes, both for links inside the app and for
 * closing or reloading the tab.
 *
 * Returns `allowNavigation`. Call it right before navigating on purpose (e.g. after creating
 * or deleting something) so that navigation isn't blocked.
 */
export function useUnsavedChanges(dirty: boolean) {
  const bypass = useRef(false)

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      dirty &&
      !bypass.current &&
      currentLocation.pathname !== nextLocation.pathname,
  )

  useEffect(() => {
    if (blocker.state !== 'blocked') return
    if (
      window.confirm('You have unsaved changes. Leave this page and lose them?')
    ) {
      blocker.proceed()
    } else {
      blocker.reset()
    }
  }, [blocker])

  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  return useCallback(() => {
    bypass.current = true
  }, [])
}

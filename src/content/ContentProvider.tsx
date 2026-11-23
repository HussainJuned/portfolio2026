import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { SiteContent } from '../../shared/content'
import { defaultContent } from '../../shared/defaults'
import { api } from '../lib/api'
import { ContentContext } from './contentContext'

const CACHE_KEY = 'site-content'

/**
 * The last content seen, so repeat visits render the right text and theme straight away
 * instead of flashing the defaults while the API responds.
 */
function readCache(): SiteContent | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    return raw
      ? { ...defaultContent, ...(JSON.parse(raw) as Partial<SiteContent>) }
      : null
  } catch {
    return null
  }
}

function writeCache(content: SiteContent) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(content))
  } catch {
    // Storage full or blocked; the cache is only a nicety.
  }
}

/** Loads site content from the API, falling back to the bundled defaults if it's unreachable. */
export function ContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<SiteContent>(
    () => readCache() ?? defaultContent,
  )
  const [loading, setLoading] = useState(true)
  const [loadFailed, setLoadFailed] = useState(false)

  useEffect(() => {
    let cancelled = false
    api
      .get<SiteContent>('/content')
      .then((fresh) => {
        if (cancelled) return
        setContent(fresh)
        writeCache(fresh)
      })
      .catch((err) => {
        console.warn('Using cached/default content:', err)
        if (!cancelled) setLoadFailed(true)
      })
      .finally(() => !cancelled && setLoading(false))
    return () => {
      cancelled = true
    }
  }, [])

  const update = useCallback((patch: Partial<SiteContent>) => {
    setContent((prev) => {
      const next = { ...prev, ...patch }
      writeCache(next)
      return next
    })
  }, [])

  const value = useMemo(
    () => ({ content, loading, loadFailed, update }),
    [content, loading, loadFailed, update],
  )
  return <ContentContext value={value}>{children}</ContentContext>
}

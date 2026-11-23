import { createContext, useContext } from 'react'
import type { SiteContent } from '../../shared/content'

export type ContentState = {
  content: SiteContent
  /** True until the first response from the API (cached or default content shows meanwhile). */
  loading: boolean
  /** The API could not be reached; the site is showing cached or default content. */
  loadFailed: boolean
  /** Replace part of the content after an admin save, so the site updates without a reload. */
  update: (patch: Partial<SiteContent>) => void
}

export const ContentContext = createContext<ContentState | null>(null)

export function useContent(): ContentState {
  const value = useContext(ContentContext)
  if (!value)
    throw new Error('useContent must be used inside <ContentProvider>')
  return value
}

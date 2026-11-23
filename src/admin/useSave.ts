import { useCallback, useState } from 'react'
import { errorMessage } from '../lib/api'

export type SaveState =
  | { status: 'idle' }
  | { status: 'saving' }
  | { status: 'saved' }
  | { status: 'error'; message: string }

/** Wraps an async save so a form can show "Saving…", "Saved" or the error. */
export function useSave() {
  const [state, setState] = useState<SaveState>({ status: 'idle' })

  const run = useCallback(async (action: () => Promise<void>) => {
    setState({ status: 'saving' })
    try {
      await action()
      setState({ status: 'saved' })
    } catch (err) {
      setState({ status: 'error', message: errorMessage(err) })
    }
  }, [])

  const reset = useCallback(() => setState({ status: 'idle' }), [])

  return { state, run, reset }
}

/** Compare a form draft with what's saved, to flag unsaved changes. */
export const isDirty = (draft: unknown, saved: unknown) =>
  JSON.stringify(draft) !== JSON.stringify(saved)

/** Move an item one place up (-1) or down (+1); out-of-range moves return the list as is. */
export function move<T>(list: T[], index: number, offset: -1 | 1): T[] {
  const target = index + offset
  if (target < 0 || target >= list.length) return list
  const next = [...list]
  ;[next[index], next[target]] = [next[target], next[index]]
  return next
}

/** Turn a title into a URL slug: "My Cool App!" → "my-cool-app". */
export const slugify = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFKD')
    // Strip accents left over from normalize(): "é" → "e".
    .replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)

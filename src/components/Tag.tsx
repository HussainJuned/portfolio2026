import type { ReactNode } from 'react'

/** Small bordered label used for skills and project technologies. Render inside a <ul>. */
export function Tag({
  children,
  small = false,
}: {
  children: ReactNode
  small?: boolean
}) {
  return (
    <li
      className={`border-border bg-background rounded-md border font-medium ${
        small ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-sm'
      }`}
    >
      {children}
    </li>
  )
}

import type { ProjectStatus } from '../../shared/content'
import { statusLabels } from './statusLabels'

export function StatusBadge({ status }: { status: ProjectStatus }) {
  return (
    <span className="border-accent text-accent rounded-full border px-3 py-0.5 text-xs font-semibold whitespace-nowrap">
      {statusLabels[status]}
    </span>
  )
}

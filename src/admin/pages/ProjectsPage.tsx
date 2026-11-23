import { useState } from 'react'
import {
  FiArrowDown,
  FiArrowUp,
  FiEdit2,
  FiExternalLink,
  FiImage,
  FiPlus,
} from 'react-icons/fi'
import { Link } from 'react-router'
import type { Project } from '../../../shared/content'
import { StatusBadge } from '../../components/StatusBadge'
import { useContent } from '../../content/contentContext'
import { api, errorMessage } from '../../lib/api'
import { IconButton, PageHeader } from '../ui'
import { move } from '../useSave'

/** Project list with reordering; editing happens on ProjectEditPage. */
export function ProjectsPage() {
  const { content, update } = useContent()
  const { projects } = content
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const reorder = async (index: number, offset: -1 | 1) => {
    const next = move(projects, index, offset)
    const previous = projects
    update({ projects: next }) // Move it straight away; roll back if the save fails.
    setBusy(true)
    setError('')
    try {
      update({
        projects: await api.put<Project[]>('/admin/projects/order', {
          ids: next.map((p) => p.id),
        }),
      })
    } catch (err) {
      update({ projects: previous })
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Projects"
        description="Shown on the home page in this order. Each one has its own details page."
        actions={
          <Link
            to="/admin/projects/new"
            className="bg-accent text-background hover:bg-accent-hover inline-flex min-h-10 items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors"
          >
            <FiPlus aria-hidden="true" /> New project
          </Link>
        }
      />

      {error && (
        <p role="alert" className="text-sm text-red-700 dark:text-red-400">
          {error}
        </p>
      )}

      {projects.length === 0 ? (
        <p className="text-muted">
          No projects yet. The Projects section is hidden until you add one.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {projects.map((project, i) => (
            <li
              key={project.id}
              className="border-border bg-surface flex items-center gap-4 rounded-2xl border p-3 pr-4"
            >
              {project.coverImage ? (
                <img
                  src={project.coverImage}
                  alt=""
                  className="border-border aspect-video w-24 shrink-0 rounded-lg border object-cover"
                />
              ) : (
                <div className="border-border text-muted grid aspect-video w-24 shrink-0 place-items-center rounded-lg border border-dashed">
                  <FiImage aria-hidden="true" />
                </div>
              )}
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <Link
                  to={`/admin/projects/${project.id}`}
                  className="hover:text-accent truncate font-semibold"
                >
                  {project.title}
                </Link>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={project.status} />
                  <span className="text-muted truncate text-xs">
                    /projects/{project.slug}
                  </span>
                </div>
              </div>
              <div className="flex shrink-0 items-center">
                <IconButton
                  label={`Move ${project.title} up`}
                  disabled={busy || i === 0}
                  onClick={() => reorder(i, -1)}
                >
                  <FiArrowUp aria-hidden="true" />
                </IconButton>
                <IconButton
                  label={`Move ${project.title} down`}
                  disabled={busy || i === projects.length - 1}
                  onClick={() => reorder(i, 1)}
                >
                  <FiArrowDown aria-hidden="true" />
                </IconButton>
                <a
                  href={`/projects/${project.slug}`}
                  target="_blank"
                  rel="noopener"
                  aria-label={`View ${project.title} on the site`}
                  title="View on site"
                  className="text-muted hover:text-accent inline-flex min-h-9 items-center px-2"
                >
                  <FiExternalLink aria-hidden="true" />
                </a>
                <Link
                  to={`/admin/projects/${project.id}`}
                  aria-label={`Edit ${project.title}`}
                  title="Edit"
                  className="text-muted hover:text-accent inline-flex min-h-9 items-center px-2"
                >
                  <FiEdit2 aria-hidden="true" />
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

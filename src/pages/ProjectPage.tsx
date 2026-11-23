import { useEffect } from 'react'
import { FaGithub } from 'react-icons/fa'
import { FiArrowLeft, FiExternalLink } from 'react-icons/fi'
import { Link, useParams } from 'react-router'
import { Markdown } from '../components/Markdown'
import { StatusBadge } from '../components/StatusBadge'
import { Tag } from '../components/Tag'
import { useContent } from '../content/contentContext'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { NotFoundPage } from './NotFoundPage'

const linkButton =
  'border-border bg-surface hover:border-accent hover:text-accent inline-flex min-h-11 items-center gap-2 rounded-lg border-2 px-4 py-2 font-semibold transition-colors'

/** Full write-up for one project: cover, meta, links, Markdown body and gallery. */
export function ProjectPage() {
  const { slug } = useParams()
  const { content, loading } = useContent()
  const project = content.projects.find((p) => p.slug === slug)
  useDocumentTitle(
    project
      ? `${project.title} – ${content.profile.name}`
      : content.profile.name,
  )

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [slug])

  if (!project) {
    // Cached content may predate a new project; wait for the API before saying "not found".
    return loading ? null : <NotFoundPage />
  }

  const dates = [project.startDate, project.endDate].filter(Boolean).join(' – ')

  return (
    <article className="py-12 md:py-16">
      <Link
        to={{ pathname: '/', hash: '#projects' }}
        className="text-muted hover:text-accent mb-8 inline-flex items-center gap-2 py-2 font-semibold transition-colors"
      >
        <FiArrowLeft aria-hidden="true" /> All projects
      </Link>

      <header className="mb-10 flex flex-col gap-5">
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge status={project.status} />
          {dates && <span className="text-muted text-sm">{dates}</span>}
        </div>
        <h1 className="font-display text-4xl leading-tight font-bold tracking-tight md:text-5xl">
          {project.title}
        </h1>
        {project.summary && (
          <p className="text-muted max-w-3xl text-lg">{project.summary}</p>
        )}
        {project.role && (
          <p>
            <span className="font-semibold">Role:</span>{' '}
            <span className="text-muted">{project.role}</span>
          </p>
        )}
        {project.tags.length > 0 && (
          <ul className="flex flex-wrap gap-2" aria-label="Technologies">
            {project.tags.map((tag) => (
              <Tag key={tag}>{tag}</Tag>
            ))}
          </ul>
        )}
        {(project.liveUrl || project.repoUrl) && (
          <div className="flex flex-wrap gap-3 pt-1">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={linkButton}
              >
                <FiExternalLink size={18} aria-hidden="true" /> Live demo
              </a>
            )}
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={linkButton}
              >
                <FaGithub size={18} aria-hidden="true" /> Source code
              </a>
            )}
          </div>
        )}
      </header>

      {project.coverImage && (
        <img
          src={project.coverImage}
          alt={`${project.title} screenshot`}
          className="border-border mb-12 w-full rounded-2xl border object-cover"
        />
      )}

      {project.body && (
        <div className="max-w-3xl">
          <Markdown>{project.body}</Markdown>
        </div>
      )}

      {project.gallery.length > 0 && (
        <section className="mt-14">
          <h2 className="font-display mb-6 text-2xl font-semibold">Gallery</h2>
          <ul className="grid gap-4 sm:grid-cols-2">
            {project.gallery.map((src, i) => (
              <li key={src}>
                <a
                  href={src}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block"
                >
                  <img
                    src={src}
                    alt={`${project.title} screenshot ${i + 1}`}
                    loading="lazy"
                    className="border-border hover:border-accent aspect-video w-full rounded-xl border object-cover transition-colors"
                  />
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  )
}

import { FiArrowRight } from 'react-icons/fi'
import { Link } from 'react-router'
import { useContent } from '../content/contentContext'
import { StatusBadge } from './StatusBadge'
import { Tag } from './Tag'

/** Project cards; each links to its details page. */
export function Projects() {
  const { projects } = useContent().content
  if (projects.length === 0) return null

  return (
    <section id="projects" className="border-border border-t py-18">
      <h2 className="font-display mb-8 text-3xl font-semibold">Projects</h2>
      <div className="grid gap-5 md:grid-cols-2">
        {projects.map((project) => (
          <article
            key={project.id}
            // The whole card is clickable through the stretched title link below.
            className="group border-border bg-surface hover:border-accent relative flex flex-col overflow-hidden rounded-2xl border transition-colors"
          >
            {project.coverImage && (
              <img
                src={project.coverImage}
                alt=""
                loading="lazy"
                className="border-border aspect-video w-full border-b object-cover"
              />
            )}
            <div className="flex flex-1 flex-col gap-4 p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <h3 className="font-display text-xl font-semibold">
                  <Link
                    to={`/projects/${project.slug}`}
                    className="after:absolute after:inset-0 after:content-['']"
                  >
                    {project.title}
                  </Link>
                </h3>
                <StatusBadge status={project.status} />
              </div>
              <p className="text-muted">{project.summary}</p>
              <ul className="flex flex-wrap gap-2" aria-label="Technologies">
                {project.tags.map((tag) => (
                  <Tag key={tag} small>
                    {tag}
                  </Tag>
                ))}
              </ul>
              <span
                aria-hidden="true"
                className="text-accent group-hover:text-accent-hover mt-auto inline-flex items-center gap-1 pt-2 font-semibold transition-colors"
              >
                View details <FiArrowRight size={18} />
              </span>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

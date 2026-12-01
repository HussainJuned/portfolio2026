import { FiArrowRight, FiExternalLink } from 'react-icons/fi'
import { Link } from 'react-router'
import type { Project } from '../../shared/content'
import { useContent } from '../content/contentContext'
import { SectionHeading } from './SectionHeading'
import { StatusBadge } from './StatusBadge'
import { Tag } from './Tag'

/** Up to this many projects, each gets a wide card (image beside the text); more go in a grid. */
const WIDE_UP_TO = 3

/**
 * The work, right after the intro, in the order set in the admin. A few projects each get a wide
 * card, the image alternating sides; with more, the first stays wide and the rest form a grid.
 * Each card opens its details page; a live site has its own button on top of that.
 */
export function Projects() {
  const { projects } = useContent().content
  if (projects.length === 0) return null
  const allWide = projects.length <= WIDE_UP_TO
  const [featured, ...rest] = projects

  return (
    <section id="projects" className="border-border border-t py-18">
      <SectionHeading eyebrow="Selected work" title="Projects" />
      <div className="flex flex-col gap-5">
        {allWide ? (
          projects.map((project, i) => (
            <ProjectCard
              key={project.id}
              project={project}
              featured
              flip={i % 2 === 1}
            />
          ))
        ) : (
          <ProjectCard project={featured} featured />
        )}
        {!allWide && rest.length > 0 && (
          <div className="grid gap-5 md:grid-cols-2">
            {rest.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

function ProjectCard({
  project,
  featured = false,
  flip = false,
}: {
  project: Project
  featured?: boolean
  /** Wide card with the image on the right instead of the left. */
  flip?: boolean
}) {
  return (
    <article
      // The whole card is clickable through the stretched title link; the live-site link sits
      // above it (relative z-10) so it stays its own target.
      className={`group border-border bg-surface hover:border-accent relative flex flex-col overflow-hidden rounded-2xl border transition-colors ${
        featured && project.coverImage
          ? `md:grid ${flip ? 'md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]' : 'md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]'}`
          : ''
      }`}
    >
      {project.coverImage && (
        <div
          className={`border-border overflow-hidden ${
            featured
              ? `border-b md:border-b-0 ${flip ? 'md:order-2 md:border-l' : 'md:border-r'}`
              : 'border-b'
          }`}
        >
          <img
            src={project.coverImage}
            alt=""
            loading={featured ? 'eager' : 'lazy'}
            className={`w-full object-cover object-left-top transition-transform duration-500 group-hover:scale-[1.02] motion-reduce:transition-none ${
              featured
                ? 'aspect-video md:aspect-auto md:h-full'
                : 'aspect-video'
            }`}
          />
        </div>
      )}
      <div
        className={`flex flex-1 flex-col gap-4 ${featured ? 'p-6 md:p-8' : 'p-6'}`}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h3
            className={`font-display font-semibold ${featured ? 'text-2xl md:text-3xl' : 'text-xl'}`}
          >
            <Link
              to={`/projects/${project.slug}`}
              className="after:absolute after:inset-0 after:content-['']"
            >
              {project.title}
            </Link>
          </h3>
          <StatusBadge status={project.status} />
        </div>
        {project.role && (
          <p className="text-accent -mt-2 text-sm font-semibold">
            {project.role}
          </p>
        )}
        <p className="text-muted">{project.summary}</p>
        <ul className="flex flex-wrap gap-2" aria-label="Technologies">
          {project.tags.map((tag) => (
            <Tag key={tag} small>
              {tag}
            </Tag>
          ))}
        </ul>
        <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 pt-2">
          <span
            aria-hidden="true"
            className="text-accent group-hover:text-accent-hover inline-flex items-center gap-1 font-semibold transition-colors"
          >
            View details <FiArrowRight size={18} />
          </span>
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted hover:text-accent relative z-10 inline-flex items-center gap-1 font-semibold transition-colors"
            >
              Live site <FiExternalLink size={16} aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </article>
  )
}

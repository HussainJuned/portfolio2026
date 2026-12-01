import { useContent } from '../content/contentContext'
import { SectionHeading } from './SectionHeading'
import { Tag } from './Tag'

/** Work history as a vertical timeline, in the order set in the admin. */
export function Experience() {
  const { experience } = useContent().content
  if (experience.length === 0) return null

  return (
    <section id="experience" className="border-border border-t py-18">
      <SectionHeading eyebrow="Where I've worked" title="Experience" />
      <ol className="border-border flex flex-col gap-10 border-l-2 pl-6 md:pl-8">
        {experience.map((job) => {
          const dates = [job.startDate, job.endDate || 'Present']
            .filter(Boolean)
            .join(' – ')
          const meta = [job.employmentType, job.location].filter(Boolean)
          return (
            <li key={job.id} className="relative">
              {/* Timeline dot, centred on the left border. */}
              <span
                aria-hidden="true"
                className="bg-accent border-background absolute top-1.5 -left-[33px] size-4 rounded-full border-4 md:-left-[41px]"
              />
              <div className="flex flex-col gap-3">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h3 className="font-display text-xl font-semibold">
                    {job.role}{' '}
                    <span className="text-muted font-sans text-base font-medium">
                      at{' '}
                      {job.companyUrl ? (
                        <a
                          href={job.companyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-accent hover:text-accent-hover font-semibold"
                        >
                          {job.company}
                        </a>
                      ) : (
                        <span className="text-foreground font-semibold">
                          {job.company}
                        </span>
                      )}
                    </span>
                  </h3>
                  {dates && (
                    <p className="text-accent text-sm font-semibold whitespace-nowrap">
                      {dates}
                    </p>
                  )}
                </div>
                {meta.length > 0 && (
                  <p className="text-muted -mt-1 text-sm">{meta.join(' · ')}</p>
                )}
                {job.highlights.length > 0 && (
                  <ul className="text-muted flex max-w-3xl list-disc flex-col gap-1.5 pl-5">
                    {job.highlights.map((point, i) => (
                      <li key={i}>{point}</li>
                    ))}
                  </ul>
                )}
                {job.tags.length > 0 && (
                  <ul
                    className="flex flex-wrap gap-2"
                    aria-label="Technologies"
                  >
                    {job.tags.map((tag) => (
                      <Tag key={tag} small>
                        {tag}
                      </Tag>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

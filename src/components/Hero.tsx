import { FiArrowRight, FiMail, FiMapPin } from 'react-icons/fi'
import { useContent } from '../content/contentContext'
import Photo from '../assests/photo.jpg'
import { socialIcons } from './socials'

/**
 * First screen visitors see: that I'm available, who I am, what I build, and the two things to
 * do next (see the work, get in touch), with the social profiles as small icons.
 */
export function Hero() {
  const { profile, contact, projects } = useContent().content
  const socials = contact.socials.filter(
    (s) => s.platform === 'github' || s.platform === 'linkedin',
  )
  const live = projects.filter((p) => p.liveUrl).length

  return (
    <section
      id="top"
      className="grid items-center gap-12 py-16 md:grid-cols-[minmax(0,1fr)_auto] md:py-24"
    >
      <div className="flex flex-col gap-6">
        <p className="border-accent/30 bg-accent/10 text-accent inline-flex w-fit items-center gap-2 rounded-full border px-3 py-1 text-sm font-semibold">
          <span className="relative flex size-2" aria-hidden="true">
            <span className="bg-accent absolute inline-flex size-full animate-ping rounded-full opacity-60 motion-reduce:animate-none" />
            <span className="bg-accent relative inline-flex size-2 rounded-full" />
          </span>
          Open to full-time roles · happy to relocate
        </p>

        <div className="flex flex-col gap-3">
          <h1 className="font-display text-5xl leading-[1.05] font-bold tracking-tight text-balance md:text-6xl">
            {profile.name}
          </h1>
          <p className="font-display text-muted text-2xl font-medium md:text-3xl">
            {profile.role}
          </p>
        </div>

        <p className="text-muted max-w-xl text-lg leading-relaxed">
          {profile.intro}
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href="#projects"
            className="bg-accent hover:bg-accent-hover text-background inline-flex min-h-12 items-center gap-2 rounded-lg px-5 py-2 font-bold transition-colors"
          >
            See my work <FiArrowRight size={18} aria-hidden="true" />
          </a>
          <a
            href="#contact"
            className="border-border bg-surface hover:border-accent hover:text-accent inline-flex min-h-12 items-center gap-2 rounded-lg border-2 px-5 py-2 font-bold transition-colors"
          >
            <FiMail size={18} aria-hidden="true" /> Contact me
          </a>
          {socials.map((social) => {
            const Icon = socialIcons[social.platform]
            return (
              <a
                key={social.url}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.label}
                title={social.label}
                className="text-muted hover:text-accent inline-flex size-12 items-center justify-center rounded-lg transition-colors"
              >
                <Icon size={22} aria-hidden="true" />
              </a>
            )
          })}
        </div>

        <ul className="text-muted flex flex-wrap gap-x-6 gap-y-2 pt-1 text-sm">
          {profile.location && (
            <li className="inline-flex items-center gap-1.5">
              <FiMapPin size={15} aria-hidden="true" /> {profile.location}
            </li>
          )}
          {projects.length > 0 && (
            <li>
              <span className="text-foreground font-semibold">
                {projects.length}
              </span>{' '}
              projects
              {live > 0 && (
                <>
                  ,{' '}
                  <span className="text-foreground font-semibold">{live}</span>{' '}
                  live
                </>
              )}
            </li>
          )}
        </ul>
      </div>

      {/* The photo on a tinted, offset card. On a phone it comes first and small, so the work isn't pushed down. */}
      <div className="relative order-first w-36 sm:w-44 md:order-none md:mx-auto md:w-72">
        <div
          className="bg-accent/15 border-accent/20 absolute inset-0 translate-x-3 translate-y-3 rounded-3xl border"
          aria-hidden="true"
        />
        <img
          src={profile.photoUrl || Photo}
          alt={`Portrait of ${profile.name}`}
          className="border-border relative aspect-4/5 w-full rounded-3xl border object-cover shadow-sm"
        />
      </div>
    </section>
  )
}

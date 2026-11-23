import { FaGithub } from 'react-icons/fa'
import { useContent } from '../content/contentContext'
import Photo from '../assests/photo.jpg'

/** First screen visitors see: name, role, short intro and main actions. */
export function Hero() {
  const { profile, contact } = useContent().content
  const github = contact.socials.find((s) => s.platform === 'github')

  return (
    <section
      id="top"
      className="flex flex-col items-center gap-12 py-20 md:flex-row md:py-28"
    >
      <div className="flex flex-1 flex-col gap-5">
        <p className="text-accent text-sm font-semibold tracking-widest uppercase">
          {profile.role}
          {profile.location && (
            <>
              {' '}
              <span className="font-bold">·</span> {profile.location}
            </>
          )}
        </p>
        <h1 className="font-display text-5xl leading-tight font-bold tracking-tight md:text-6xl">
          {profile.name}
        </h1>
        <p className="text-muted max-w-xl text-lg">{profile.intro}</p>
        {github && (
          <div className="flex flex-wrap gap-3 pt-2 md:gap-5">
            <a
              href={github.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-background text-foreground hover:bg-foreground hover:text-background inline-flex min-h-12 items-center gap-2 rounded-lg border-2 px-3 py-2 font-bold transition-colors sm:px-5"
            >
              <FaGithub
                size={18}
                aria-hidden="true"
                // GitHub's mark is black on light and white on dark; flip with the hover background.
                className="text-foreground group-hover:text-background transition-colors"
              />{' '}
              View GitHub
            </a>
          </div>
        )}
      </div>
      <img
        src={profile.photoUrl || Photo}
        alt={`Portrait of ${profile.name}`}
        className="border-border aspect-4/5 w-56 rounded-2xl border object-cover md:w-64"
      />
    </section>
  )
}

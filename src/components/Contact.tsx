import { FiMail, FiPhone } from 'react-icons/fi'
import { useContent } from '../content/contentContext'
import { socialIcons } from './socials'

const secondary =
  'border-border bg-surface hover:border-accent hover:text-accent inline-flex min-h-12 items-center gap-2 rounded-lg border-2 px-4 py-2 font-semibold transition-colors'

/** Closing call to action: a tinted panel with email first, then phone and social profiles. */
export function Contact() {
  const { email, phone, message, socials } = useContent().content.contact

  return (
    <section id="contact" className="border-border border-t py-18">
      <div className="border-accent/25 bg-accent/5 rounded-3xl border px-6 py-10 md:px-12 md:py-14">
        <p className="text-accent text-sm font-semibold tracking-widest uppercase">
          Get in touch
        </p>
        <h2 className="font-display mt-2 text-3xl font-semibold text-balance md:text-4xl">
          Let&apos;s build something together
        </h2>
        {message && (
          <p className="text-muted mt-4 max-w-2xl text-lg">{message}</p>
        )}
        <ul className="mt-8 flex flex-wrap gap-3">
          {email && (
            <li className="max-w-full">
              <a
                href={`mailto:${email}`}
                className="bg-accent hover:bg-accent-hover text-background inline-flex min-h-12 max-w-full items-center gap-2 rounded-lg px-5 py-2 font-bold break-all transition-colors"
              >
                <FiMail size={18} aria-hidden="true" className="shrink-0" />
                {email}
              </a>
            </li>
          )}
          {phone && (
            <li>
              <a
                href={`tel:${phone.replace(/[^\d+]/g, '')}`}
                className={secondary}
              >
                <FiPhone size={18} aria-hidden="true" />
                {phone}
              </a>
            </li>
          )}
          {socials.map((social) => {
            const Icon = socialIcons[social.platform]
            return (
              <li key={social.url}>
                <a
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={secondary}
                >
                  <Icon size={18} aria-hidden="true" />
                  {social.label}
                </a>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

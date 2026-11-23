import { FiMail, FiPhone } from 'react-icons/fi'
import { useContent } from '../content/contentContext'
import { socialIcons } from './socials'

const buttonClass =
  'border-border bg-surface hover:border-accent hover:text-accent inline-flex min-h-12 items-center gap-2 rounded-lg border-2 px-4 py-2 font-semibold transition-colors'

/** Closing call to action with email, phone and social links. */
export function Contact() {
  const { email, phone, message, socials } = useContent().content.contact

  return (
    <section id="contact" className="border-border border-t py-18">
      <h2 className="font-display mb-4 text-3xl font-semibold">Contact</h2>
      {message && <p className="text-muted mb-8 max-w-2xl">{message}</p>}
      <ul className="flex flex-wrap gap-3 md:gap-5">
        {email && (
          <li>
            <a href={`mailto:${email}`} className={buttonClass}>
              <FiMail size={18} aria-hidden="true" />
              {email}
            </a>
          </li>
        )}
        {phone && (
          <li>
            <a
              href={`tel:${phone.replace(/[^\d+]/g, '')}`}
              className={buttonClass}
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
                className={buttonClass}
              >
                <Icon size={18} aria-hidden="true" />
                {social.label}
              </a>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

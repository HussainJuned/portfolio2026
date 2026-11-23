import { Link } from 'react-router'
import { useContent } from '../content/contentContext'

/** Site footer with copyright and a back-to-top link. */
export function Footer() {
  const { name } = useContent().content.profile

  return (
    <footer className="border-border border-t">
      <div className="text-muted mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-6 py-6 text-sm">
        <p>
          © {new Date().getFullYear()} {name}
        </p>
        <Link
          to={{ pathname: '/', hash: '#top' }}
          className="hover:text-accent py-2 transition-colors"
        >
          Back to top ↑
        </Link>
      </div>
    </footer>
  )
}

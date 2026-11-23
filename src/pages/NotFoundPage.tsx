import { Link } from 'react-router'
import { useDocumentTitle } from '../lib/useDocumentTitle'

export function NotFoundPage() {
  useDocumentTitle('Page not found')

  return (
    <section className="flex flex-col items-start gap-5 py-28">
      <p className="text-accent text-sm font-semibold tracking-widest uppercase">
        404
      </p>
      <h1 className="font-display text-4xl font-bold">Page not found</h1>
      <p className="text-muted">
        The page you were looking for doesn't exist or has moved.
      </p>
      <Link
        to="/"
        className="text-accent hover:text-accent-hover py-2 font-semibold"
      >
        Back to the home page
      </Link>
    </section>
  )
}

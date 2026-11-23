import { useContent } from '../content/contentContext'

export function About() {
  const { about } = useContent().content.profile

  return (
    <section id="about" className="border-border border-t py-18">
      <h2 className="font-display mb-6 text-3xl font-semibold">About</h2>
      <div className="text-muted flex max-w-2xl flex-col gap-4">
        {about.map((paragraph, index) => (
          // Paragraphs have no ids and only change on an admin save, so the index is fine.
          <p key={index}>{paragraph}</p>
        ))}
      </div>
    </section>
  )
}

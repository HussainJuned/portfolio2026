import { useContent } from '../content/contentContext'
import { SectionHeading } from './SectionHeading'

export function About() {
  const { about } = useContent().content.profile

  return (
    <section id="about" className="border-border border-t py-18">
      <SectionHeading eyebrow="Who I am" title="About" />
      <div className="text-muted flex max-w-2xl flex-col gap-4 text-lg leading-relaxed">
        {about.map((paragraph, index) => (
          // Paragraphs have no ids and only change on an admin save, so the index is fine.
          <p key={index}>{paragraph}</p>
        ))}
      </div>
    </section>
  )
}

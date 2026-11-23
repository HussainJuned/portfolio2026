import { useContent } from '../content/contentContext'
import { Tag } from './Tag'

/** Tech stack grouped by area, rendered as tag lists. */
export function Skills() {
  const { skills } = useContent().content
  if (skills.length === 0) return null

  return (
    <section id="skills" className="border-border border-t py-18">
      <h2 className="font-display mb-8 text-3xl font-semibold">Skills</h2>
      <div className="grid gap-5 sm:grid-cols-2">
        {skills.map((group) => (
          <div
            key={group.id}
            className="border-border bg-surface rounded-2xl border p-6"
          >
            <h3 className="text-accent mb-4 text-sm font-semibold tracking-widest uppercase">
              {group.title}
            </h3>
            <ul className="flex flex-wrap gap-2">
              {group.items.map((item) => (
                <Tag key={item}>{item}</Tag>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}

/** A section's title with a small line above it, the same on every home page section. */
export function SectionHeading({
  eyebrow,
  title,
}: {
  eyebrow?: string
  title: string
}) {
  return (
    <div className="mb-8 flex flex-col gap-2">
      {eyebrow && (
        <p className="text-accent text-sm font-semibold tracking-widest uppercase">
          {eyebrow}
        </p>
      )}
      <h2 className="font-display text-3xl font-semibold md:text-4xl">
        {title}
      </h2>
    </div>
  )
}

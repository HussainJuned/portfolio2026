import { useState, type FormEvent } from 'react'
import { FiPlus } from 'react-icons/fi'
import { EMPLOYMENT_TYPES, type Experience } from '../../../shared/content'
import { useContent } from '../../content/contentContext'
import { api } from '../../lib/api'
import {
  Button,
  Card,
  ListControls,
  PageHeader,
  SaveBar,
  SelectField,
  TagsField,
  TextAreaField,
  TextField,
} from '../ui'
import { useUnsavedChanges } from '../useUnsavedChanges'
import { isDirty, move, useSave } from '../useSave'

/** Highlights are edited as one line per bullet point, so the draft keeps them as text. */
type Entry = Omit<Experience, 'id' | 'highlights'> & { highlights: string }

const toDraft = (list: Experience[]): Entry[] =>
  list.map(({ id: _id, highlights, ...rest }) => ({
    ...rest,
    highlights: highlights.join('\n'),
  }))

const toPayload = (draft: Entry[]) =>
  draft.map((e) => ({
    ...e,
    highlights: e.highlights
      .split('\n')
      .map((line) => line.replace(/^\s*[-*•]\s*/, '').trim())
      .filter(Boolean),
  }))

const emptyEntry: Entry = {
  role: '',
  company: '',
  companyUrl: '',
  location: '',
  employmentType: 'Full-time',
  startDate: '',
  endDate: '',
  highlights: '',
  tags: [],
}

const typeOptions = [
  { value: '', label: '—' },
  ...EMPLOYMENT_TYPES.map((t) => ({ value: t, label: t })),
]

export function ExperiencePage() {
  const { content, update } = useContent()
  const [draft, setDraft] = useState<Entry[]>(() => toDraft(content.experience))
  const { state, run } = useSave()
  const dirty = isDirty(draft, toDraft(content.experience))
  useUnsavedChanges(dirty)

  const setEntry = (i: number, patch: Partial<Entry>) =>
    setDraft((d) => d.map((e, j) => (j === i ? { ...e, ...patch } : e)))

  const submit = (e: FormEvent) => {
    e.preventDefault()
    run(async () => {
      const saved = await api.put<Experience[]>(
        '/admin/experience',
        toPayload(draft),
      )
      update({ experience: saved })
      setDraft(toDraft(saved))
    })
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-6">
      <PageHeader
        title="Experience"
        description="Jobs shown as a timeline, in this order. Put the most recent first."
      />

      {draft.length === 0 && (
        <p className="text-muted">
          No experience yet. The section is hidden on the site until you add a
          job.
        </p>
      )}

      {draft.map((job, i) => (
        <Card key={i}>
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold">
              {job.role || 'New job'}
              {job.company && (
                <span className="text-muted font-normal">
                  {' '}
                  at {job.company}
                </span>
              )}
            </h2>
            <ListControls
              index={i}
              length={draft.length}
              itemName={job.role || 'job'}
              onMove={(offset) => setDraft(move(draft, i, offset))}
              onRemove={() => setDraft(draft.filter((_, j) => j !== i))}
            />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField
              label="Role"
              value={job.role}
              onChange={(role) => setEntry(i, { role })}
              required
            />
            <TextField
              label="Company"
              value={job.company}
              onChange={(company) => setEntry(i, { company })}
              required
            />
            <TextField
              label="Company website"
              type="url"
              placeholder="https://"
              value={job.companyUrl}
              onChange={(companyUrl) => setEntry(i, { companyUrl })}
            />
            <TextField
              label="Location"
              placeholder="e.g. Remote, or Lisbon"
              value={job.location}
              onChange={(location) => setEntry(i, { location })}
            />
            <SelectField
              label="Employment type"
              value={job.employmentType}
              options={
                // Keep a value saved before the list changed selectable.
                typeOptions.some((o) => o.value === job.employmentType)
                  ? typeOptions
                  : [
                      ...typeOptions,
                      { value: job.employmentType, label: job.employmentType },
                    ]
              }
              onChange={(employmentType) => setEntry(i, { employmentType })}
            />
            <div className="grid grid-cols-2 gap-3">
              <TextField
                label="Start"
                placeholder="e.g. Jun 2025"
                value={job.startDate}
                onChange={(startDate) => setEntry(i, { startDate })}
              />
              <TextField
                label="End"
                hint="Empty = Present"
                placeholder="Present"
                value={job.endDate}
                onChange={(endDate) => setEntry(i, { endDate })}
              />
            </div>
          </div>
          <TextAreaField
            label="What you did"
            hint="One bullet point per line."
            rows={4}
            value={job.highlights}
            onChange={(highlights) => setEntry(i, { highlights })}
          />
          <TagsField
            label="Technologies"
            value={job.tags}
            onChange={(tags) => setEntry(i, { tags })}
            placeholder="e.g. Laravel"
          />
        </Card>
      ))}

      <div>
        <Button
          onClick={() => setDraft([...draft, { ...emptyEntry }])}
          disabled={draft.length >= 30}
        >
          <FiPlus aria-hidden="true" /> Add job
        </Button>
      </div>

      <SaveBar state={state} dirty={dirty} />
    </form>
  )
}

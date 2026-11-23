import { useState, type FormEvent } from 'react'
import { FiPlus } from 'react-icons/fi'
import type { Profile } from '../../../shared/content'
import { useContent } from '../../content/contentContext'
import { api } from '../../lib/api'
import {
  Button,
  Card,
  ImageField,
  ListControls,
  PageHeader,
  SaveBar,
  TextAreaField,
  TextField,
} from '../ui'
import { useUnsavedChanges } from '../useUnsavedChanges'
import { isDirty, move, useSave } from '../useSave'

export function ProfilePage() {
  const { content, update } = useContent()
  const [draft, setDraft] = useState<Profile>(content.profile)
  const { state, run } = useSave()
  const dirty = isDirty(draft, content.profile)
  useUnsavedChanges(dirty)

  const set = <K extends keyof Profile>(key: K, value: Profile[K]) =>
    setDraft((d) => ({ ...d, [key]: value }))

  const submit = (e: FormEvent) => {
    e.preventDefault()
    run(async () => {
      const saved = await api.put<Profile>('/admin/profile', {
        ...draft,
        about: draft.about.filter((p) => p.trim()),
      })
      update({ profile: saved })
      setDraft(saved)
    })
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-6">
      <PageHeader
        title="Profile"
        description="Your name, headline and the About section."
      />

      <Card title="Basics">
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            label="Full name"
            value={draft.name}
            onChange={(v) => set('name', v)}
            required
          />
          <TextField
            label="Navbar name"
            hint="Short name shown top-left, e.g. your surname."
            value={draft.brand}
            onChange={(v) => set('brand', v)}
            required
          />
          <TextField
            label="Role"
            value={draft.role}
            onChange={(v) => set('role', v)}
            required
          />
          <TextField
            label="Location"
            value={draft.location}
            onChange={(v) => set('location', v)}
          />
        </div>
        <TextAreaField
          label="Intro"
          hint="Shown under your name at the top of the page."
          value={draft.intro}
          onChange={(v) => set('intro', v)}
        />
      </Card>

      <Card title="Photo">
        <ImageField
          label="Portrait"
          hint="Leave empty to use the bundled photo. Portrait images (4:5) fit best."
          value={draft.photoUrl}
          onChange={(v) => set('photoUrl', v)}
          previewClass="aspect-4/5 w-40"
        />
      </Card>

      <Card title="About">
        {draft.about.map((paragraph, i) => (
          <div key={i} className="flex items-start gap-2">
            <div className="flex-1">
              <TextAreaField
                label={`Paragraph ${i + 1}`}
                value={paragraph}
                rows={3}
                onChange={(v) =>
                  set(
                    'about',
                    draft.about.map((p, j) => (j === i ? v : p)),
                  )
                }
              />
            </div>
            <div className="pt-6">
              <ListControls
                index={i}
                length={draft.about.length}
                itemName={`paragraph ${i + 1}`}
                onMove={(offset) => set('about', move(draft.about, i, offset))}
                onRemove={() =>
                  set(
                    'about',
                    draft.about.filter((_, j) => j !== i),
                  )
                }
              />
            </div>
          </div>
        ))}
        <div>
          <Button
            onClick={() => set('about', [...draft.about, ''])}
            disabled={draft.about.length >= 10}
          >
            <FiPlus aria-hidden="true" /> Add paragraph
          </Button>
        </div>
      </Card>

      <SaveBar state={state} dirty={dirty} />
    </form>
  )
}

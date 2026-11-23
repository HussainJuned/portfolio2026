import { useState, type FormEvent } from 'react'
import { FiPlus } from 'react-icons/fi'
import type { SkillGroup } from '../../../shared/content'
import { useContent } from '../../content/contentContext'
import { api } from '../../lib/api'
import {
  Button,
  Card,
  ListControls,
  PageHeader,
  SaveBar,
  TagsField,
  TextField,
} from '../ui'
import { useUnsavedChanges } from '../useUnsavedChanges'
import { isDirty, move, useSave } from '../useSave'

type Draft = { title: string; items: string[] }[]

const toDraft = (groups: SkillGroup[]): Draft =>
  groups.map(({ title, items }) => ({ title, items }))

export function SkillsPage() {
  const { content, update } = useContent()
  const [draft, setDraft] = useState<Draft>(() => toDraft(content.skills))
  const { state, run } = useSave()
  const dirty = isDirty(draft, toDraft(content.skills))
  useUnsavedChanges(dirty)

  const setGroup = (i: number, patch: Partial<Draft[number]>) =>
    setDraft((d) => d.map((g, j) => (j === i ? { ...g, ...patch } : g)))

  const submit = (e: FormEvent) => {
    e.preventDefault()
    run(async () => {
      const saved = await api.put<SkillGroup[]>('/admin/skills', draft)
      update({ skills: saved })
      setDraft(toDraft(saved))
    })
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-6">
      <PageHeader
        title="Skills"
        description="Groups of skills, shown as cards in this order."
      />

      {draft.map((group, i) => (
        <Card key={i}>
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <TextField
                label="Group title"
                value={group.title}
                onChange={(title) => setGroup(i, { title })}
                required
              />
            </div>
            <ListControls
              index={i}
              length={draft.length}
              itemName={group.title || 'group'}
              onMove={(offset) => setDraft(move(draft, i, offset))}
              onRemove={() => setDraft(draft.filter((_, j) => j !== i))}
            />
          </div>
          <TagsField
            label="Skills"
            value={group.items}
            onChange={(items) => setGroup(i, { items })}
            placeholder="e.g. React"
          />
        </Card>
      ))}

      <div>
        <Button
          onClick={() => setDraft([...draft, { title: '', items: [] }])}
          disabled={draft.length >= 20}
        >
          <FiPlus aria-hidden="true" /> Add group
        </Button>
      </div>

      <SaveBar state={state} dirty={dirty} />
    </form>
  )
}

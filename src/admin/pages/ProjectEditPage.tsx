import { useState, type FormEvent } from 'react'
import { FiArrowLeft, FiTrash2 } from 'react-icons/fi'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import { PROJECT_STATUSES, type Project } from '../../../shared/content'
import { Markdown } from '../../components/Markdown'
import { statusLabels } from '../../components/statusLabels'
import { useContent } from '../../content/contentContext'
import { api, errorMessage } from '../../lib/api'
import {
  Button,
  Card,
  Field,
  GalleryField,
  ImageField,
  inputClass,
  PageHeader,
  SaveBar,
  SelectField,
  TagsField,
  TextAreaField,
  TextField,
} from '../ui'
import { useUnsavedChanges } from '../useUnsavedChanges'
import { isDirty, slugify, useSave } from '../useSave'

type Draft = Omit<Project, 'id'>

const emptyProject: Draft = {
  slug: '',
  title: '',
  summary: '',
  body: '',
  tags: [],
  status: 'in-progress',
  role: '',
  startDate: '',
  endDate: '',
  coverImage: '',
  gallery: [],
  liveUrl: '',
  repoUrl: '',
}

const toDraft = ({ id: _id, ...rest }: Project): Draft => rest

const statusOptions = PROJECT_STATUSES.map((s) => ({
  value: s,
  label: statusLabels[s],
}))

/** Create (/admin/projects/new) or edit (/admin/projects/:id) one project. */
export function ProjectEditPage() {
  const { id } = useParams()
  const { content } = useContent()
  const project = id
    ? content.projects.find((p) => p.id === Number(id))
    : undefined

  if (id && !project) return <Navigate to="/admin/projects" replace />
  // Keyed so switching between projects resets the form.
  return <ProjectForm key={project?.id ?? 'new'} project={project} />
}

function ProjectForm({ project }: { project?: Project }) {
  const { content, update } = useContent()
  const navigate = useNavigate()
  const saved = project ? toDraft(project) : emptyProject
  const [draft, setDraft] = useState<Draft>(saved)
  // New projects get a slug from the title until the slug is edited by hand.
  const [slugTouched, setSlugTouched] = useState(!!project)
  const [tab, setTab] = useState<'write' | 'preview'>('write')
  const [deleteError, setDeleteError] = useState('')
  const { state, run } = useSave()
  const dirty = isDirty(draft, saved)
  const allowNavigation = useUnsavedChanges(dirty)

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setDraft((d) => ({ ...d, [key]: value }))

  const submit = (e: FormEvent) => {
    e.preventDefault()
    run(async () => {
      if (project) {
        const updated = await api.put<Project>(
          `/admin/projects/${project.id}`,
          draft,
        )
        update({
          projects: content.projects.map((p) =>
            p.id === updated.id ? updated : p,
          ),
        })
        setDraft(toDraft(updated))
      } else {
        const created = await api.post<Project>('/admin/projects', draft)
        update({ projects: [...content.projects, created] })
        allowNavigation()
        navigate(`/admin/projects/${created.id}`, { replace: true })
      }
    })
  }

  const remove = async () => {
    if (
      !project ||
      !window.confirm(`Delete "${project.title}"? This can't be undone.`)
    )
      return
    try {
      await api.delete(`/admin/projects/${project.id}`)
      update({ projects: content.projects.filter((p) => p.id !== project.id) })
      allowNavigation()
      navigate('/admin/projects', { replace: true })
    } catch (err) {
      setDeleteError(errorMessage(err))
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-6">
      <Link
        to="/admin/projects"
        className="text-muted hover:text-accent inline-flex items-center gap-2 self-start text-sm font-semibold"
      >
        <FiArrowLeft aria-hidden="true" /> All projects
      </Link>
      <PageHeader
        title={project ? project.title : 'New project'}
        actions={
          project && (
            <Button variant="danger" onClick={remove}>
              <FiTrash2 aria-hidden="true" /> Delete
            </Button>
          )
        }
      />
      {deleteError && (
        <p role="alert" className="text-sm text-red-700 dark:text-red-400">
          {deleteError}
        </p>
      )}

      <Card title="Overview">
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            label="Title"
            value={draft.title}
            required
            onChange={(title) =>
              setDraft((d) => ({
                ...d,
                title,
                ...(!slugTouched && { slug: slugify(title) }),
              }))
            }
          />
          <TextField
            label="URL slug"
            hint={`Page address: /projects/${draft.slug || '…'}`}
            value={draft.slug}
            required
            pattern="[a-z0-9]+(-[a-z0-9]+)*"
            title="Lowercase letters, numbers and dashes"
            onChange={(v) => {
              setSlugTouched(true)
              set('slug', v.toLowerCase())
            }}
          />
          <SelectField
            label="Status"
            value={draft.status}
            options={statusOptions}
            onChange={(v) => set('status', v)}
          />
          <TextField
            label="Your role"
            placeholder="e.g. Solo developer"
            value={draft.role}
            onChange={(v) => set('role', v)}
          />
          <TextField
            label="Start"
            placeholder="e.g. Jan 2025"
            value={draft.startDate}
            onChange={(v) => set('startDate', v)}
          />
          <TextField
            label="End"
            placeholder="e.g. Mar 2025, or leave empty"
            value={draft.endDate}
            onChange={(v) => set('endDate', v)}
          />
        </div>
        <TextAreaField
          label="Summary"
          hint="Shown on the project card and at the top of the details page."
          value={draft.summary}
          onChange={(v) => set('summary', v)}
        />
        <TagsField
          label="Technologies"
          value={draft.tags}
          onChange={(v) => set('tags', v)}
          placeholder="e.g. React"
        />
      </Card>

      <Card title="Links">
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            label="Live demo URL"
            type="url"
            placeholder="https://"
            value={draft.liveUrl}
            onChange={(v) => set('liveUrl', v)}
          />
          <TextField
            label="Source code URL"
            type="url"
            placeholder="https://github.com/…"
            value={draft.repoUrl}
            onChange={(v) => set('repoUrl', v)}
          />
        </div>
      </Card>

      <Card title="Images">
        <ImageField
          label="Cover image"
          hint="Shown on the card and the details page. 16:9 works best. JPEG, PNG, WebP, GIF or AVIF, up to 5 MB."
          value={draft.coverImage}
          onChange={(v) => set('coverImage', v)}
        />
        <GalleryField
          label="Gallery"
          value={draft.gallery}
          onChange={(v) => set('gallery', v)}
        />
      </Card>

      <Card title="Write-up">
        <Field
          label="Details page text"
          hint="Markdown: ## Heading, **bold**, - list, [link](https://…), `code`."
        >
          {(fieldId) => (
            <div className="flex flex-col gap-2">
              <div role="tablist" className="flex gap-1">
                {(['write', 'preview'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    role="tab"
                    aria-selected={tab === t}
                    onClick={() => setTab(t)}
                    className={`cursor-pointer rounded-md px-3 py-1 text-sm font-semibold capitalize ${
                      tab === t
                        ? 'bg-accent text-background'
                        : 'text-muted hover:text-accent'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              {tab === 'write' ? (
                <textarea
                  id={fieldId}
                  value={draft.body}
                  rows={16}
                  onChange={(e) => set('body', e.target.value)}
                  placeholder={
                    '## The problem\n\nWhat the project solves…\n\n## How I built it\n\n- …'
                  }
                  className={`${inputClass} resize-y font-mono text-sm`}
                />
              ) : (
                <div className="border-border bg-background min-h-40 rounded-lg border p-4">
                  {draft.body.trim() ? (
                    <Markdown>{draft.body}</Markdown>
                  ) : (
                    <p className="text-muted">Nothing to preview yet.</p>
                  )}
                </div>
              )}
            </div>
          )}
        </Field>
      </Card>

      <SaveBar
        state={state}
        dirty={dirty}
        label={project ? 'Save changes' : 'Create project'}
      />
    </form>
  )
}

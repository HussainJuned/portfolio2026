import {
  useEffect,
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type TextareaHTMLAttributes,
} from 'react'
import {
  FiArrowDown,
  FiArrowLeft,
  FiArrowRight,
  FiArrowUp,
  FiTrash2,
  FiUpload,
  FiX,
} from 'react-icons/fi'
import { MdDragIndicator } from 'react-icons/md'
import { api, errorMessage } from '../lib/api'
import { move, type SaveState } from './useSave'

/** Shared building blocks for the admin forms. */

export const inputClass =
  'border-border bg-background text-foreground placeholder:text-muted/60 focus:border-accent w-full rounded-lg border px-3 py-2 outline-none transition-colors'

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string
  description?: string
  actions?: ReactNode
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-3xl font-semibold">{title}</h1>
        {description && <p className="text-muted mt-2">{description}</p>}
      </div>
      {actions}
    </div>
  )
}

export function Card({
  title,
  children,
}: {
  title?: string
  children: ReactNode
}) {
  return (
    <section className="border-border bg-surface flex flex-col gap-5 rounded-2xl border p-6">
      {title && <h2 className="font-display text-lg font-semibold">{title}</h2>}
      {children}
    </section>
  )
}

type FieldProps = {
  label: string
  hint?: string
  children: (id: string) => ReactNode
}

/** Label + control + optional hint. `children` receives the id to put on the control. */
export function Field({ label, hint, children }: FieldProps) {
  const id = useId()
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      {children(id)}
      {hint && <p className="text-muted text-xs">{hint}</p>}
    </div>
  )
}

type TextFieldProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'onChange' | 'value'
> & {
  label: string
  hint?: string
  value: string
  onChange: (value: string) => void
}

export function TextField({
  label,
  hint,
  value,
  onChange,
  ...rest
}: TextFieldProps) {
  return (
    <Field label={label} hint={hint}>
      {(id) => (
        <input
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={inputClass}
          {...rest}
        />
      )}
    </Field>
  )
}

type TextAreaFieldProps = Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  'onChange' | 'value'
> & {
  label: string
  hint?: string
  value: string
  onChange: (value: string) => void
}

export function TextAreaField({
  label,
  hint,
  value,
  onChange,
  rows = 4,
  ...rest
}: TextAreaFieldProps) {
  return (
    <Field label={label} hint={hint}>
      {(id) => (
        <textarea
          id={id}
          value={value}
          rows={rows}
          onChange={(e) => onChange(e.target.value)}
          className={`${inputClass} resize-y`}
          {...rest}
        />
      )}
    </Field>
  )
}

type SelectFieldProps<T extends string> = {
  label: string
  value: T
  options: { value: T; label: string }[]
  onChange: (value: T) => void
}

export function SelectField<T extends string>({
  label,
  value,
  options,
  onChange,
}: SelectFieldProps<T>) {
  return (
    <Field label={label}>
      {(id) => (
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value as T)}
          className={inputClass}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      )}
    </Field>
  )
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost'
}

const buttonVariants = {
  primary: 'bg-accent text-background hover:bg-accent-hover border-transparent',
  secondary: 'border-border bg-surface hover:border-accent hover:text-accent',
  danger:
    'border-red-600/40 text-red-700 hover:bg-red-600 hover:text-white dark:text-red-400',
  ghost: 'border-transparent text-muted hover:text-accent',
}

export function Button({
  variant = 'secondary',
  className = '',
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${buttonVariants[variant]} ${className}`}
      {...rest}
    />
  )
}

/** Square icon button with an accessible label. */
export function IconButton({
  label,
  children,
  ...rest
}: ButtonProps & { label: string }) {
  return (
    <Button
      variant="ghost"
      aria-label={label}
      title={label}
      className="min-h-9 px-2"
      {...rest}
    >
      {children}
    </Button>
  )
}

/** Up / down / remove controls for an item in an editable list. */
export function ListControls({
  index,
  length,
  onMove,
  onRemove,
  horizontal = false,
  itemName,
}: {
  index: number
  length: number
  onMove: (offset: -1 | 1) => void
  onRemove: () => void
  horizontal?: boolean
  itemName: string
}) {
  const Prev = horizontal ? FiArrowLeft : FiArrowUp
  const Next = horizontal ? FiArrowRight : FiArrowDown
  return (
    <div className="flex shrink-0 items-center">
      <IconButton
        label={`Move ${itemName} ${horizontal ? 'left' : 'up'}`}
        disabled={index === 0}
        onClick={() => onMove(-1)}
      >
        <Prev aria-hidden="true" />
      </IconButton>
      <IconButton
        label={`Move ${itemName} ${horizontal ? 'right' : 'down'}`}
        disabled={index === length - 1}
        onClick={() => onMove(1)}
      >
        <Next aria-hidden="true" />
      </IconButton>
      <IconButton label={`Remove ${itemName}`} onClick={onRemove}>
        <FiTrash2 aria-hidden="true" />
      </IconButton>
    </div>
  )
}

/** Save button plus status text. Sits at the bottom of every form. */
export function SaveBar({
  state,
  dirty,
  label = 'Save changes',
}: {
  state: SaveState
  dirty: boolean
  label?: string
}) {
  const saving = state.status === 'saving'
  return (
    <div className="border-border bg-background/90 sticky bottom-0 z-10 -mx-1 flex flex-wrap items-center gap-4 border-t px-1 py-4 backdrop-blur">
      <Button type="submit" variant="primary" disabled={saving || !dirty}>
        {saving ? 'Saving…' : label}
      </Button>
      <p role="status" className="text-sm">
        {state.status === 'error' ? (
          <span className="text-red-700 dark:text-red-400">
            {state.message}
          </span>
        ) : dirty ? (
          <span className="text-muted">You have unsaved changes</span>
        ) : state.status === 'saved' ? (
          <span className="text-accent">Saved. The site is updated.</span>
        ) : null}
      </p>
    </div>
  )
}

/** The list with the item at `from` moved to `to`. */
const moveTo = <T,>(list: T[], from: number, to: number) => {
  const next = [...list]
  const [item] = next.splice(from, 1)
  next.splice(to, 0, item)
  return next
}

/**
 * Chip-style list input: type and press Enter or comma to add, × to remove. The order is the
 * order shown on the site: drag a chip by its handle (mouse or finger), or focus a chip and press
 * ← / →.
 */
export function TagsField({
  label,
  hint,
  value,
  onChange,
  placeholder,
}: {
  label: string
  hint?: string
  value: string[]
  onChange: (value: string[]) => void
  placeholder?: string
}) {
  const [pending, setPending] = useState('')
  // The chip being dragged (by its current index), and the latest list for the window listeners.
  const listId = useId()
  const [dragging, setDragging] = useState<number | null>(null)
  const latest = useRef({ value, onChange, dragging })
  useEffect(() => {
    latest.current = { value, onChange, dragging }
  })

  // While dragging: the chip under the pointer is where the dragged one goes; the list reorders
  // as the pointer moves over the others. Listening on window keeps it going outside the chip.
  useEffect(() => {
    if (dragging === null) return
    const onMove = (e: PointerEvent) => {
      const { value, onChange, dragging: from } = latest.current
      if (from === null) return
      const over = document
        .elementFromPoint(e.clientX, e.clientY)
        ?.closest<HTMLElement>('[data-tag-index]')
      const to = over ? Number(over.dataset.tagIndex) : NaN
      if (
        Number.isInteger(to) &&
        to !== from &&
        over?.dataset.tagList === listId
      ) {
        onChange(moveTo(value, from, to))
        setDragging(to)
      }
    }
    const onUp = () => setDragging(null)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
    }
  }, [dragging, listId])

  /** ← / → on a focused chip moves it, and keeps the focus on it. */
  const onChipKey = (e: KeyboardEvent<HTMLSpanElement>, i: number) => {
    const to =
      e.key === 'ArrowLeft' ? i - 1 : e.key === 'ArrowRight' ? i + 1 : null
    if (to === null || to < 0 || to >= value.length) return
    e.preventDefault()
    onChange(moveTo(value, i, to))
    requestAnimationFrame(() =>
      document
        .querySelector<HTMLElement>(
          `[data-tag-list="${listId}"][data-tag-index="${to}"]`,
        )
        ?.focus(),
    )
  }

  const add = () => {
    const tag = pending.trim().replace(/,$/, '')
    if (tag && !value.some((v) => v.toLowerCase() === tag.toLowerCase()))
      onChange([...value, tag])
    setPending('')
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      add()
    } else if (e.key === 'Backspace' && pending === '' && value.length > 0) {
      onChange(value.slice(0, -1))
    }
  }

  return (
    <Field
      label={label}
      hint={
        hint ??
        'Press Enter or comma to add. Drag ⋮⋮ (or click one and press ← →) to change the order.'
      }
    >
      {(id) => (
        <div
          className={`${inputClass} focus-within:border-accent flex flex-wrap items-center gap-2`}
        >
          {value.map((tag, i) => (
            <span
              key={tag}
              data-tag-index={i}
              data-tag-list={listId}
              tabIndex={0}
              onKeyDown={(e) => onChipKey(e, i)}
              aria-label={`${tag}, ${i + 1} of ${value.length}. Arrow keys move it.`}
              className={`border-border bg-surface focus-visible:outline-accent inline-flex items-center gap-1 rounded-md border py-0.5 pr-1 pl-0.5 text-sm transition-shadow select-none focus-visible:outline-2 ${
                dragging === i ? 'border-accent shadow-md' : ''
              }`}
            >
              <span
                // The handle only: touching the rest of the chip still scrolls the page.
                onPointerDown={(e) => {
                  e.preventDefault()
                  setDragging(i)
                }}
                aria-hidden="true"
                title="Drag to reorder"
                className="text-muted hover:text-accent cursor-grab touch-none rounded p-0.5 active:cursor-grabbing"
              >
                <MdDragIndicator size={16} />
              </span>
              {tag}
              <button
                type="button"
                onClick={() => onChange(value.filter((v) => v !== tag))}
                aria-label={`Remove ${tag}`}
                className="text-muted hover:text-accent cursor-pointer rounded p-0.5"
              >
                <FiX size={14} aria-hidden="true" />
              </button>
            </span>
          ))}
          <input
            id={id}
            value={pending}
            onChange={(e) => setPending(e.target.value)}
            onKeyDown={onKeyDown}
            onBlur={add}
            placeholder={value.length === 0 ? placeholder : undefined}
            className="min-w-32 flex-1 bg-transparent py-0.5 outline-none"
          />
        </div>
      )}
    </Field>
  )
}

const ACCEPT = 'image/jpeg,image/png,image/webp,image/gif,image/avif'

/** Hidden file input behind a button; uploads each picked image and reports the URLs. */
function UploadButton({
  label,
  multiple = false,
  onUploaded,
  onError,
}: {
  label: string
  multiple?: boolean
  onUploaded: (urls: string[]) => void
  onError: (message: string) => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)

  const upload = async (files: FileList | null) => {
    if (!files?.length) return
    setBusy(true)
    onError('')
    const urls: string[] = []
    try {
      for (const file of Array.from(files))
        urls.push(await api.uploadImage(file))
    } catch (err) {
      onError(errorMessage(err))
    } finally {
      if (urls.length) onUploaded(urls)
      setBusy(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        multiple={multiple}
        hidden
        onChange={(e) => upload(e.target.files)}
      />
      <Button onClick={() => inputRef.current?.click()} disabled={busy}>
        <FiUpload aria-hidden="true" /> {busy ? 'Uploading…' : label}
      </Button>
    </>
  )
}

/** Single image with preview, upload/replace and remove. */
export function ImageField({
  label,
  hint,
  value,
  onChange,
  previewClass = 'aspect-video w-full max-w-md',
}: {
  label: string
  hint?: string
  value: string
  onChange: (url: string) => void
  previewClass?: string
}) {
  const [error, setError] = useState('')
  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-semibold">{label}</span>
      {value ? (
        <img
          src={value}
          alt=""
          className={`border-border rounded-xl border object-cover ${previewClass}`}
        />
      ) : (
        <div
          className={`border-border text-muted grid place-items-center rounded-xl border border-dashed text-sm ${previewClass}`}
        >
          No image
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <UploadButton
          label={value ? 'Replace' : 'Upload'}
          onUploaded={([url]) => onChange(url)}
          onError={setError}
        />
        {value && (
          <Button variant="ghost" onClick={() => onChange('')}>
            Remove
          </Button>
        )}
      </div>
      {error && (
        <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
      )}
      {hint && <p className="text-muted text-xs">{hint}</p>}
    </div>
  )
}

/** Ordered list of images: add several at once, reorder, remove. */
export function GalleryField({
  label,
  value,
  onChange,
}: {
  label: string
  value: string[]
  onChange: (urls: string[]) => void
}) {
  const [error, setError] = useState('')
  return (
    <div className="flex flex-col gap-3">
      <span className="text-sm font-semibold">{label}</span>
      {value.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {value.map((url, i) => (
            <li
              key={url}
              className="border-border bg-background flex flex-col overflow-hidden rounded-xl border"
            >
              <img
                src={url}
                alt={`Gallery image ${i + 1}`}
                className="aspect-video w-full object-cover"
              />
              <div className="flex justify-center">
                <ListControls
                  horizontal
                  index={i}
                  length={value.length}
                  itemName={`image ${i + 1}`}
                  onMove={(offset) => onChange(move(value, i, offset))}
                  onRemove={() => onChange(value.filter((_, j) => j !== i))}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
      <div>
        <UploadButton
          label="Add images"
          multiple
          onUploaded={(urls) => onChange([...value, ...urls])}
          onError={setError}
        />
      </div>
      {error && (
        <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
      )}
    </div>
  )
}

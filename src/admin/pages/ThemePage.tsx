import { useState, type FormEvent } from 'react'
import { FiCheck } from 'react-icons/fi'
import {
  THEME_MODES,
  type ThemeMode,
  type ThemeSettings,
} from '../../../shared/content'
import { useContent } from '../../content/contentContext'
import { api } from '../../lib/api'
import { themePresets, type Palette } from '../../theme/presets'
import { Card, PageHeader, SaveBar } from '../ui'
import { useUnsavedChanges } from '../useUnsavedChanges'
import { isDirty, useSave } from '../useSave'

const modeLabels: Record<ThemeMode, { label: string; hint: string }> = {
  system: {
    label: 'Follow the visitor’s device',
    hint: 'Light or dark, matching their OS setting.',
  },
  light: { label: 'Light', hint: 'Visitors can still switch to dark.' },
  dark: { label: 'Dark', hint: 'Visitors can still switch to light.' },
}

/** Mini mock of the site in one palette. */
function Swatch({ palette }: { palette: Palette }) {
  return (
    <div
      className="flex flex-1 flex-col gap-1.5 rounded-lg border p-3"
      style={{ background: palette.background, borderColor: palette.border }}
    >
      <div
        className="h-2 w-3/4 rounded-full"
        style={{ background: palette.foreground }}
      />
      <div
        className="h-1.5 w-full rounded-full"
        style={{ background: palette.muted, opacity: 0.6 }}
      />
      <div
        className="mt-1 h-4 w-12 rounded"
        style={{ background: palette.accent }}
      />
    </div>
  )
}

export function ThemePage() {
  const { content, update } = useContent()
  const [draft, setDraft] = useState<ThemeSettings>(content.theme)
  const { state, run } = useSave()
  const dirty = isDirty(draft, content.theme)
  useUnsavedChanges(dirty)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    run(async () => {
      const saved = await api.put<ThemeSettings>('/admin/theme', draft)
      update({ theme: saved })
      setDraft(saved)
    })
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-6">
      <PageHeader
        title="Theme"
        description="Colours and the default light/dark mode for visitors."
      />

      <Card title="Colour preset">
        <div
          role="radiogroup"
          aria-label="Colour preset"
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {themePresets.map((preset) => {
            const selected = draft.preset === preset.id
            return (
              <button
                key={preset.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setDraft((d) => ({ ...d, preset: preset.id }))}
                className={`flex cursor-pointer flex-col gap-3 rounded-xl border-2 p-3 text-left transition-colors ${
                  selected
                    ? 'border-accent'
                    : 'border-border hover:border-muted'
                }`}
              >
                <div className="flex gap-2">
                  <Swatch palette={preset.light} />
                  <Swatch palette={preset.dark} />
                </div>
                <span className="flex items-center justify-between font-semibold">
                  {preset.name}
                  {selected && (
                    <FiCheck className="text-accent" aria-hidden="true" />
                  )}
                </span>
              </button>
            )
          })}
        </div>
        <p className="text-muted text-sm">
          Each card shows the light and dark versions. Save to apply it to the
          site.
        </p>
      </Card>

      <Card title="Default mode">
        <fieldset className="flex flex-col gap-3">
          <legend className="sr-only">Default mode</legend>
          {THEME_MODES.map((mode) => (
            <label key={mode} className="flex cursor-pointer items-start gap-3">
              <input
                type="radio"
                name="defaultMode"
                value={mode}
                checked={draft.defaultMode === mode}
                onChange={() => setDraft((d) => ({ ...d, defaultMode: mode }))}
                className="accent-accent mt-1"
              />
              <span>
                <span className="block font-semibold">
                  {modeLabels[mode].label}
                </span>
                <span className="text-muted text-sm">
                  {modeLabels[mode].hint}
                </span>
              </span>
            </label>
          ))}
        </fieldset>
        <p className="text-muted text-sm">
          Visitors who already used the light/dark toggle keep their own choice.
        </p>
      </Card>

      <SaveBar state={state} dirty={dirty} />
    </form>
  )
}

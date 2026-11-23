import { useState, type FormEvent } from 'react'
import { FiPlus } from 'react-icons/fi'
import {
  SOCIAL_PLATFORMS,
  type ContactInfo,
  type SocialLink,
} from '../../../shared/content'
import { socialIcons, socialPlatformNames } from '../../components/socials'
import { useContent } from '../../content/contentContext'
import { api } from '../../lib/api'
import {
  Button,
  Card,
  ListControls,
  PageHeader,
  SaveBar,
  SelectField,
  TextAreaField,
  TextField,
} from '../ui'
import { useUnsavedChanges } from '../useUnsavedChanges'
import { isDirty, move, useSave } from '../useSave'

const platformOptions = SOCIAL_PLATFORMS.map((p) => ({
  value: p,
  label: socialPlatformNames[p],
}))

export function ContactPage() {
  const { content, update } = useContent()
  const [draft, setDraft] = useState<ContactInfo>(content.contact)
  const { state, run } = useSave()
  const dirty = isDirty(draft, content.contact)
  useUnsavedChanges(dirty)

  const set = <K extends keyof ContactInfo>(key: K, value: ContactInfo[K]) =>
    setDraft((d) => ({ ...d, [key]: value }))

  const setSocial = (i: number, patch: Partial<SocialLink>) =>
    set(
      'socials',
      draft.socials.map((s, j) => (j === i ? { ...s, ...patch } : s)),
    )

  const submit = (e: FormEvent) => {
    e.preventDefault()
    run(async () => {
      const saved = await api.put<ContactInfo>('/admin/contact', draft)
      update({ contact: saved })
      setDraft(saved)
    })
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-6">
      <PageHeader
        title="Contact & socials"
        description="How people reach you. Shown in the Contact section."
      />

      <Card title="Contact details">
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            label="Email"
            type="email"
            value={draft.email}
            onChange={(v) => set('email', v)}
          />
          <TextField
            label="Phone"
            hint="Optional. Leave empty to hide it."
            type="tel"
            value={draft.phone}
            onChange={(v) => set('phone', v)}
          />
        </div>
        <TextAreaField
          label="Message"
          hint="Short text above the contact buttons."
          value={draft.message}
          rows={3}
          onChange={(v) => set('message', v)}
        />
      </Card>

      <Card title="Social links">
        <p className="text-muted -mt-2 text-sm">
          The GitHub link also powers the "View GitHub" button at the top of the
          page.
        </p>
        {draft.socials.map((social, i) => {
          const Icon = socialIcons[social.platform]
          return (
            <div
              key={i}
              className="border-border flex flex-col gap-4 rounded-xl border p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-semibold">
                  <Icon aria-hidden="true" />{' '}
                  {social.label || socialPlatformNames[social.platform]}
                </span>
                <ListControls
                  index={i}
                  length={draft.socials.length}
                  itemName={social.label || 'link'}
                  onMove={(offset) =>
                    set('socials', move(draft.socials, i, offset))
                  }
                  onRemove={() =>
                    set(
                      'socials',
                      draft.socials.filter((_, j) => j !== i),
                    )
                  }
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-[10rem_10rem_1fr]">
                <SelectField
                  label="Platform"
                  value={social.platform}
                  options={platformOptions}
                  onChange={(platform) => {
                    // Keep a custom label, but follow the platform if it still had the default.
                    const wasDefault =
                      social.label === socialPlatformNames[social.platform]
                    setSocial(i, {
                      platform,
                      ...(wasDefault && {
                        label: socialPlatformNames[platform],
                      }),
                    })
                  }}
                />
                <TextField
                  label="Label"
                  value={social.label}
                  onChange={(label) => setSocial(i, { label })}
                  required
                />
                <TextField
                  label="URL"
                  type="url"
                  placeholder="https://"
                  value={social.url}
                  onChange={(url) => setSocial(i, { url })}
                  required
                />
              </div>
            </div>
          )
        })}
        <div>
          <Button
            onClick={() =>
              set('socials', [
                ...draft.socials,
                { platform: 'website', label: 'Website', url: '' },
              ])
            }
            disabled={draft.socials.length >= 12}
          >
            <FiPlus aria-hidden="true" /> Add link
          </Button>
        </div>
      </Card>

      <SaveBar state={state} dirty={dirty} />
    </form>
  )
}

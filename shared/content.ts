/**
 * Content types shared by the site (src/) and the API (server/).
 * This file must stay dependency-free so both sides can import it.
 */

export type SocialPlatform =
  | 'github'
  | 'linkedin'
  | 'x'
  | 'instagram'
  | 'facebook'
  | 'youtube'
  | 'website'
  | 'other'

export type SocialLink = {
  platform: SocialPlatform
  label: string
  url: string
}

export type Profile = {
  name: string
  /** Short brand shown in the navbar, e.g. "Juned". */
  brand: string
  role: string
  location: string
  intro: string
  about: string[]
  /** URL of the portrait, either an /uploads/... path or empty for the bundled photo. */
  photoUrl: string
}

export type ContactInfo = {
  email: string
  phone: string
  message: string
  socials: SocialLink[]
}

export type SkillGroup = {
  id: number
  title: string
  items: string[]
}

export type Experience = {
  id: number
  role: string
  company: string
  companyUrl: string
  location: string
  /** e.g. "Full-time", "Part-time", "Internship"; empty to hide. */
  employmentType: string
  /** Free text such as "Jun 2025". */
  startDate: string
  /** Empty means the job is current ("Present"). */
  endDate: string
  /** Bullet points about what you did. */
  highlights: string[]
  tags: string[]
}

export type ProjectStatus = 'in-progress' | 'research' | 'completed'

export type Project = {
  id: number
  slug: string
  title: string
  /** One-paragraph summary shown on the card. */
  summary: string
  /** Long write-up for the details page, in Markdown. */
  body: string
  tags: string[]
  status: ProjectStatus
  role: string
  /** Free text such as "Jan 2025" or "2024"; empty when unknown. */
  startDate: string
  endDate: string
  coverImage: string
  gallery: string[]
  liveUrl: string
  repoUrl: string
}

export type ThemePresetId = 'teal' | 'indigo' | 'amber' | 'rose' | 'slate'
export type ThemeMode = 'system' | 'light' | 'dark'

export type ThemeSettings = {
  preset: ThemePresetId
  /** What visitors see before they pick light/dark themselves. */
  defaultMode: ThemeMode
}

export type SiteContent = {
  profile: Profile
  contact: ContactInfo
  experience: Experience[]
  skills: SkillGroup[]
  projects: Project[]
  theme: ThemeSettings
}

export const EMPLOYMENT_TYPES = [
  'Full-time',
  'Part-time',
  'Contract',
  'Freelance',
  'Internship',
]

export const PROJECT_STATUSES: ProjectStatus[] = [
  'in-progress',
  'research',
  'completed',
]
export const THEME_PRESET_IDS: ThemePresetId[] = [
  'teal',
  'indigo',
  'amber',
  'rose',
  'slate',
]
export const THEME_MODES: ThemeMode[] = ['system', 'light', 'dark']
export const SOCIAL_PLATFORMS: SocialPlatform[] = [
  'github',
  'linkedin',
  'x',
  'instagram',
  'facebook',
  'youtube',
  'website',
  'other',
]

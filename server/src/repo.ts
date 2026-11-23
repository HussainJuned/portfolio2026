import type {
  ContactInfo,
  Experience,
  Profile,
  Project,
  SiteContent,
  SkillGroup,
  ThemeSettings,
} from '../../shared/content.ts'
import { db } from './db.ts'
import type { ExperienceInput, ProjectInput } from './schemas.ts'

/** Data access for portfolio content. Routes go through these functions, never raw SQL. */

type Settings = { profile: Profile; contact: ContactInfo; theme: ThemeSettings }

function getSetting<K extends keyof Settings>(key: K): Settings[K] {
  const row = db
    .prepare('SELECT value FROM settings WHERE key = ?')
    .get(key) as { value: string } | undefined
  if (!row) throw new Error(`Missing setting: ${key}`)
  return JSON.parse(row.value)
}

export function setSetting<K extends keyof Settings>(
  key: K,
  value: Settings[K],
): Settings[K] {
  db.prepare(
    'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
  ).run(key, JSON.stringify(value))
  return value
}

type ExperienceRow = {
  id: number
  role: string
  company: string
  company_url: string
  location: string
  employment_type: string
  start_date: string
  end_date: string
  highlights: string
  tags: string
}

export function listExperience(): Experience[] {
  const rows = db
    .prepare('SELECT * FROM experience ORDER BY position, id')
    .all() as ExperienceRow[]
  return rows.map((r) => ({
    id: r.id,
    role: r.role,
    company: r.company,
    companyUrl: r.company_url,
    location: r.location,
    employmentType: r.employment_type,
    startDate: r.start_date,
    endDate: r.end_date,
    highlights: JSON.parse(r.highlights),
    tags: JSON.parse(r.tags),
  }))
}

/** Like skills, the admin saves the whole list (including its order) at once. */
export function replaceExperience(entries: ExperienceInput): Experience[] {
  const insert = db.prepare(`
    INSERT INTO experience (role, company, company_url, location, employment_type, start_date,
                            end_date, highlights, tags, position)
    VALUES (@role, @company, @companyUrl, @location, @employmentType, @startDate,
            @endDate, @highlights, @tags, @position)
  `)
  db.transaction(() => {
    db.prepare('DELETE FROM experience').run()
    entries.forEach((e, i) =>
      insert.run({
        ...e,
        highlights: JSON.stringify(e.highlights),
        tags: JSON.stringify(e.tags),
        position: i,
      }),
    )
  })()
  return listExperience()
}

type SkillRow = { id: number; title: string; items: string }

export function listSkills(): SkillGroup[] {
  const rows = db
    .prepare('SELECT id, title, items FROM skill_groups ORDER BY position, id')
    .all() as SkillRow[]
  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    items: JSON.parse(r.items),
  }))
}

/** Skills are small, so the admin saves the whole list (including its order) at once. */
export function replaceSkills(
  groups: { title: string; items: string[] }[],
): SkillGroup[] {
  const insert = db.prepare(
    'INSERT INTO skill_groups (title, items, position) VALUES (?, ?, ?)',
  )
  db.transaction(() => {
    db.prepare('DELETE FROM skill_groups').run()
    groups.forEach((g, i) => insert.run(g.title, JSON.stringify(g.items), i))
  })()
  return listSkills()
}

type ProjectRow = {
  id: number
  slug: string
  title: string
  summary: string
  body: string
  tags: string
  status: Project['status']
  role: string
  start_date: string
  end_date: string
  cover_image: string
  gallery: string
  live_url: string
  repo_url: string
}

function toProject(r: ProjectRow): Project {
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    summary: r.summary,
    body: r.body,
    tags: JSON.parse(r.tags),
    status: r.status,
    role: r.role,
    startDate: r.start_date,
    endDate: r.end_date,
    coverImage: r.cover_image,
    gallery: JSON.parse(r.gallery),
    liveUrl: r.live_url,
    repoUrl: r.repo_url,
  }
}

const toParams = (p: ProjectInput) => ({
  ...p,
  tags: JSON.stringify(p.tags),
  gallery: JSON.stringify(p.gallery),
})

export function listProjects(): Project[] {
  const rows = db
    .prepare('SELECT * FROM projects ORDER BY position, id')
    .all() as ProjectRow[]
  return rows.map(toProject)
}

export function getProject(id: number): Project | undefined {
  const row = db.prepare('SELECT * FROM projects WHERE id = ?').get(id) as
    ProjectRow | undefined
  return row && toProject(row)
}

export function slugTaken(slug: string, exceptId?: number): boolean {
  return !!db
    .prepare('SELECT 1 FROM projects WHERE slug = ? AND id != ?')
    .get(slug, exceptId ?? 0)
}

export function createProject(input: ProjectInput): Project {
  // New projects go to the end of the list.
  const { next } = db
    .prepare('SELECT COALESCE(MAX(position), -1) + 1 AS next FROM projects')
    .get() as { next: number }
  const result = db
    .prepare(
      `INSERT INTO projects (slug, title, summary, body, tags, status, role, start_date, end_date,
                             cover_image, gallery, live_url, repo_url, position)
       VALUES (@slug, @title, @summary, @body, @tags, @status, @role, @startDate, @endDate,
               @coverImage, @gallery, @liveUrl, @repoUrl, @position)`,
    )
    .run({ ...toParams(input), position: next })
  return getProject(Number(result.lastInsertRowid))!
}

export function updateProject(
  id: number,
  input: ProjectInput,
): Project | undefined {
  const result = db
    .prepare(
      `UPDATE projects SET slug = @slug, title = @title, summary = @summary, body = @body,
         tags = @tags, status = @status, role = @role, start_date = @startDate,
         end_date = @endDate, cover_image = @coverImage, gallery = @gallery,
         live_url = @liveUrl, repo_url = @repoUrl
       WHERE id = @id`,
    )
    .run({ ...toParams(input), id })
  return result.changes ? getProject(id) : undefined
}

export function deleteProject(id: number): boolean {
  return db.prepare('DELETE FROM projects WHERE id = ?').run(id).changes > 0
}

/** Set the display order. `ids` must list every project exactly once. */
export function reorderProjects(ids: number[]): boolean {
  const existing = new Set(listProjects().map((p) => p.id))
  const valid =
    ids.length === existing.size &&
    new Set(ids).size === ids.length &&
    ids.every((id) => existing.has(id))
  if (!valid) return false

  const update = db.prepare('UPDATE projects SET position = ? WHERE id = ?')
  db.transaction(() => ids.forEach((id, i) => update.run(i, id)))()
  return true
}

export function getSiteContent(): SiteContent {
  return {
    profile: getSetting('profile'),
    contact: getSetting('contact'),
    theme: getSetting('theme'),
    experience: listExperience(),
    skills: listSkills(),
    projects: listProjects(),
  }
}

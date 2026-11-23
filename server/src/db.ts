import fs from 'node:fs'
import path from 'node:path'
import Database from 'better-sqlite3'
import { defaultContent } from '../../shared/defaults.ts'
import { config } from './config.ts'

fs.mkdirSync(path.dirname(config.dbPath), { recursive: true })

export const db = new Database(config.dbPath)
db.pragma('journal_mode = WAL')
db.pragma('foreign_keys = ON')

db.exec(`
  CREATE TABLE IF NOT EXISTS settings (
    key   TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS skill_groups (
    id       INTEGER PRIMARY KEY AUTOINCREMENT,
    title    TEXT NOT NULL,
    items    TEXT NOT NULL,
    position INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS projects (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    slug        TEXT NOT NULL UNIQUE,
    title       TEXT NOT NULL,
    summary     TEXT NOT NULL,
    body        TEXT NOT NULL,
    tags        TEXT NOT NULL,
    status      TEXT NOT NULL,
    role        TEXT NOT NULL,
    start_date  TEXT NOT NULL,
    end_date    TEXT NOT NULL,
    cover_image TEXT NOT NULL,
    gallery     TEXT NOT NULL,
    live_url    TEXT NOT NULL,
    repo_url    TEXT NOT NULL,
    position    INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS experience (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    role            TEXT NOT NULL,
    company         TEXT NOT NULL,
    company_url     TEXT NOT NULL,
    location        TEXT NOT NULL,
    employment_type TEXT NOT NULL,
    start_date      TEXT NOT NULL,
    end_date        TEXT NOT NULL,
    highlights      TEXT NOT NULL,
    tags            TEXT NOT NULL,
    position        INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    username      TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT NOT NULL,
    created_at    TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL
  );
`)

/**
 * Schema version, stored in SQLite's user_version. Bump it and add a step to `migrate()`
 * whenever existing databases need changing.
 *   1: initial content tables
 *   2: work experience
 */
const SCHEMA_VERSION = 2

function insertDefaultExperience() {
  const insert = db.prepare(`
    INSERT INTO experience (role, company, company_url, location, employment_type, start_date,
                            end_date, highlights, tags, position)
    VALUES (@role, @company, @companyUrl, @location, @employmentType, @startDate,
            @endDate, @highlights, @tags, @position)
  `)
  defaultContent.experience.forEach((e, i) =>
    insert.run({
      role: e.role,
      company: e.company,
      companyUrl: e.companyUrl,
      location: e.location,
      employmentType: e.employmentType,
      startDate: e.startDate,
      endDate: e.endDate,
      highlights: JSON.stringify(e.highlights),
      tags: JSON.stringify(e.tags),
      position: i,
    }),
  )
}

/** Fill a brand-new database with the starting content. */
function seed() {
  const hasContent = db
    .prepare("SELECT 1 FROM settings WHERE key = 'profile'")
    .get()
  if (hasContent) return

  const insertSetting = db.prepare(
    'INSERT INTO settings (key, value) VALUES (?, ?)',
  )
  const insertSkill = db.prepare(
    'INSERT INTO skill_groups (title, items, position) VALUES (?, ?, ?)',
  )
  const insertProject = db.prepare(`
    INSERT INTO projects (slug, title, summary, body, tags, status, role, start_date, end_date,
                          cover_image, gallery, live_url, repo_url, position)
    VALUES (@slug, @title, @summary, @body, @tags, @status, @role, @startDate, @endDate,
            @coverImage, @gallery, @liveUrl, @repoUrl, @position)
  `)

  db.transaction(() => {
    const { profile, contact, theme, skills, projects } = defaultContent
    insertSetting.run('profile', JSON.stringify(profile))
    insertSetting.run('contact', JSON.stringify(contact))
    insertSetting.run('theme', JSON.stringify(theme))
    skills.forEach((group, i) =>
      insertSkill.run(group.title, JSON.stringify(group.items), i),
    )
    projects.forEach((p, i) =>
      insertProject.run({
        slug: p.slug,
        title: p.title,
        summary: p.summary,
        body: p.body,
        tags: JSON.stringify(p.tags),
        status: p.status,
        role: p.role,
        startDate: p.startDate,
        endDate: p.endDate,
        coverImage: p.coverImage,
        gallery: JSON.stringify(p.gallery),
        liveUrl: p.liveUrl,
        repoUrl: p.repoUrl,
        position: i,
      }),
    )
    insertDefaultExperience()
    db.pragma(`user_version = ${SCHEMA_VERSION}`)
  })()
}

/** Bring databases created by older versions up to date. Each step runs once. */
function migrate() {
  const version = db.pragma('user_version', { simple: true }) as number
  db.transaction(() => {
    if (version < 2) insertDefaultExperience()
    db.pragma(`user_version = ${SCHEMA_VERSION}`)
  })()
}

seed()
migrate()

import fs from 'node:fs/promises'
import path from 'node:path'
import { config } from './config.ts'
import { getSiteContent } from './repo.ts'

/**
 * Deletes uploaded images that no content refers to any more (replaced photos, removed
 * gallery images, deleted projects).
 *
 * Images are uploaded before the form that uses them is saved, so a file is only removed
 * once it's older than the grace period. That leaves plenty of time to finish an edit.
 */
const GRACE_MS = 24 * 60 * 60 * 1000
const INTERVAL_MS = 6 * 60 * 60 * 1000

const UPLOAD_NAME = /^[a-f0-9]{32}\.[a-z]+$/

export async function removeUnusedUploads(): Promise<string[]> {
  // Search all content as text, so images linked inside Markdown write-ups count too.
  const json = JSON.stringify(getSiteContent())
  const referenced = new Set(
    Array.from(
      json.matchAll(/\/uploads\/([a-f0-9]{32}\.[a-z]+)/g),
      (m) => m[1],
    ),
  )

  const removed: string[] = []
  const cutoff = Date.now() - GRACE_MS
  for (const name of await fs.readdir(config.uploadDir)) {
    // Leave anything we didn't create (and anything still in use) alone.
    if (!UPLOAD_NAME.test(name) || referenced.has(name)) continue
    const file = path.join(config.uploadDir, name)
    const { mtimeMs } = await fs.stat(file)
    if (mtimeMs > cutoff) continue
    await fs.unlink(file)
    removed.push(name)
  }
  return removed
}

/** Run the cleanup at startup and then every few hours. */
export function scheduleUploadCleanup() {
  const run = () =>
    removeUnusedUploads()
      .then((removed) => {
        if (removed.length)
          console.log(`Removed ${removed.length} unused upload(s)`)
      })
      .catch((err) => console.error('Upload cleanup failed:', err))

  run()
  // unref() so the timer never keeps the process alive on its own.
  setInterval(run, INTERVAL_MS).unref()
}

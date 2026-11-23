import path from 'node:path'
import { fileURLToPath } from 'node:url'

const serverRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
)

const isProduction = process.env.NODE_ENV === 'production'

/** Runtime settings, all overridable with environment variables. */
export const config = {
  isProduction,
  port: Number(process.env.PORT ?? 3001),
  host: process.env.HOST ?? '127.0.0.1',
  dbPath: path.resolve(
    process.env.DB_PATH ?? path.join(serverRoot, 'data', 'portfolio.db'),
  ),
  uploadDir: path.resolve(
    process.env.UPLOAD_DIR ?? path.join(serverRoot, 'data', 'uploads'),
  ),
  /** Send the session cookie over HTTPS only. On by default in production. */
  secureCookies: process.env.SECURE_COOKIES
    ? process.env.SECURE_COOKIES === 'true'
    : isProduction,
  sessionDays: 7,
  maxUploadBytes: 5 * 1024 * 1024,
}

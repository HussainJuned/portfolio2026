import cookieParser from 'cookie-parser'
import express, { type ErrorRequestHandler } from 'express'
import multer from 'multer'
import { ZodError } from 'zod'
import { loadUser } from './auth.ts'
import { scheduleUploadCleanup } from './cleanup.ts'
import { config } from './config.ts'
import { getSiteContent } from './repo.ts'
import { adminRouter } from './routes/admin.ts'
import { authRouter } from './routes/auth.ts'
import { UploadError } from './uploads.ts'

const app = express()

// Caddy sits in front and passes the visitor's IP on (login rate limit). Trust it only from
// where Caddy connects: the same machine by default, or the Docker network when the API runs
// in a container (TRUST_PROXY=uniquelocal, i.e. private addresses).
app.set('trust proxy', process.env.TRUST_PROXY ?? 'loopback')
app.disable('x-powered-by')

app.use(express.json({ limit: '200kb' }))
app.use(cookieParser())

app.use(
  '/uploads',
  express.static(config.uploadDir, {
    // File names are random and never reused, so they can be cached forever.
    immutable: true,
    maxAge: '1y',
    fallthrough: false,
    setHeaders: (res) => res.setHeader('X-Content-Type-Options', 'nosniff'),
  }),
)

const api = express.Router()
api.use((_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store')
  next()
})
api.use(loadUser)
api.get('/health', (_req, res) => {
  res.json({ ok: true })
})
api.get('/content', (_req, res) => {
  res.json(getSiteContent())
})
api.use('/auth', authRouter)
api.use('/admin', adminRouter)
api.use((_req, res) => {
  res.status(404).json({ error: 'Not found' })
})
app.use('/api', api)

const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ZodError) {
    const first = err.issues[0]
    const field = first?.path.join('.')
    res.status(400).json({
      error: field
        ? `${field}: ${first.message}`
        : (first?.message ?? 'Invalid request'),
      issues: err.issues,
    })
    return
  }
  if (err instanceof UploadError) {
    res.status(400).json({ error: err.message })
    return
  }
  if (err instanceof multer.MulterError) {
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? `Images must be ${config.maxUploadBytes / 1024 / 1024} MB or smaller`
        : err.message
    res.status(400).json({ error: message })
    return
  }
  // express.json() parse errors and static-file 404s carry their own status.
  const status = typeof err?.status === 'number' ? err.status : 500
  if (status >= 500) console.error(err)
  // Don't echo internal messages (they can include file paths) for 404s and 500s.
  const message =
    status >= 500 ? 'Server error' : status === 404 ? 'Not found' : err.message
  res.status(status).json({ error: message })
}
app.use(errorHandler)

app.listen(config.port, config.host, () => {
  console.log(`API listening on http://${config.host}:${config.port}`)
  scheduleUploadCleanup()
})

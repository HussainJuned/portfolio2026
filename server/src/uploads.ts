import crypto from 'node:crypto'
import fs from 'node:fs'
import multer from 'multer'
import { config } from './config.ts'

fs.mkdirSync(config.uploadDir, { recursive: true })

/**
 * Allowed image types and the extension each is saved with. SVG is left out on purpose:
 * it can carry scripts.
 */
const EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
}

export class UploadError extends Error {}

/** Accepts a single image in the `file` field and saves it under a random name. */
export const imageUpload = multer({
  storage: multer.diskStorage({
    destination: config.uploadDir,
    filename: (_req, file, cb) =>
      cb(
        null,
        `${crypto.randomBytes(16).toString('hex')}.${EXTENSIONS[file.mimetype]}`,
      ),
  }),
  limits: { fileSize: config.maxUploadBytes, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (EXTENSIONS[file.mimetype]) cb(null, true)
    else
      cb(
        new UploadError('Only JPEG, PNG, WebP, GIF or AVIF images are allowed'),
      )
  },
}).single('file')

import crypto from 'node:crypto'
import { promisify } from 'node:util'
import type { NextFunction, Request, Response } from 'express'
import { config } from './config.ts'
import { db } from './db.ts'

const scrypt = promisify(crypto.scrypt) as (
  password: string,
  salt: Buffer,
  keylen: number,
) => Promise<Buffer>

export const SESSION_COOKIE = 'portfolio_session'
const KEY_LENGTH = 64

/** Stored as scrypt$<salt hex>$<hash hex>. */
export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.randomBytes(16)
  const hash = await scrypt(password, salt, KEY_LENGTH)
  return `scrypt$${salt.toString('hex')}$${hash.toString('hex')}`
}

export async function verifyPassword(
  password: string,
  stored: string,
): Promise<boolean> {
  const [scheme, saltHex, hashHex] = stored.split('$')
  if (scheme !== 'scrypt' || !saltHex || !hashHex) return false
  const expected = Buffer.from(hashHex, 'hex')
  const actual = await scrypt(
    password,
    Buffer.from(saltHex, 'hex'),
    expected.length,
  )
  return crypto.timingSafeEqual(actual, expected)
}

/** A real hash to compare against when the username doesn't exist, so timing doesn't reveal it. */
export const DUMMY_HASH = await hashPassword(
  crypto.randomBytes(16).toString('hex'),
)

/** Only a hash of the session token is stored, so a leaked database can't be used to log in. */
const hashToken = (token: string) =>
  crypto.createHash('sha256').update(token).digest('hex')

export type User = { id: number; username: string }
type UserRow = User & { password_hash: string }

export function findUserByUsername(username: string): UserRow | undefined {
  return db
    .prepare('SELECT id, username, password_hash FROM users WHERE username = ?')
    .get(username) as UserRow | undefined
}

export function findUserById(id: number): UserRow | undefined {
  return db
    .prepare('SELECT id, username, password_hash FROM users WHERE id = ?')
    .get(id) as UserRow | undefined
}

export function setUserPassword(id: number, passwordHash: string) {
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(
    passwordHash,
    id,
  )
}

const cookieOptions = {
  httpOnly: true,
  // Strict stops other sites from sending logged-in requests (CSRF).
  sameSite: 'strict' as const,
  path: '/api',
}

export function createSession(res: Response, userId: number) {
  const token = crypto.randomBytes(32).toString('base64url')
  const maxAge = config.sessionDays * 24 * 60 * 60 * 1000
  db.prepare(
    'INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)',
  ).run(hashToken(token), userId, Date.now() + maxAge)
  res.cookie(SESSION_COOKIE, token, {
    ...cookieOptions,
    secure: config.secureCookies,
    maxAge,
  })
}

export function destroySession(req: Request, res: Response) {
  const token: string | undefined = req.cookies?.[SESSION_COOKIE]
  if (token)
    db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(
      hashToken(token),
    )
  res.clearCookie(SESSION_COOKIE, {
    ...cookieOptions,
    secure: config.secureCookies,
  })
}

/** Log out every other device, e.g. after a password change. */
export function destroyOtherSessions(req: Request, userId: number) {
  const token: string = req.cookies?.[SESSION_COOKIE] ?? ''
  db.prepare('DELETE FROM sessions WHERE user_id = ? AND token_hash != ?').run(
    userId,
    hashToken(token),
  )
}

declare module 'express-serve-static-core' {
  interface Request {
    user?: User
  }
}

/** Attaches `req.user` when the request carries a valid session cookie. */
export function loadUser(req: Request, _res: Response, next: NextFunction) {
  const token: string | undefined = req.cookies?.[SESSION_COOKIE]
  if (token) {
    db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(Date.now())
    req.user = db
      .prepare(
        `SELECT users.id, users.username FROM sessions
         JOIN users ON users.id = sessions.user_id
         WHERE sessions.token_hash = ?`,
      )
      .get(hashToken(token)) as User | undefined
  }
  next()
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.user) {
    res.status(401).json({ error: 'Not logged in' })
    return
  }
  next()
}

/** Simple in-memory limit on failed login attempts per IP. */
const failures = new Map<string, { count: number; resetAt: number }>()
const MAX_FAILURES = 10
const WINDOW_MS = 15 * 60 * 1000

export function isLoginBlocked(ip: string): boolean {
  const entry = failures.get(ip)
  return !!entry && entry.resetAt > Date.now() && entry.count >= MAX_FAILURES
}

export function recordLoginFailure(ip: string) {
  const now = Date.now()
  const entry = failures.get(ip)
  if (!entry || entry.resetAt < now)
    failures.set(ip, { count: 1, resetAt: now + WINDOW_MS })
  else entry.count++
}

export function clearLoginFailures(ip: string) {
  failures.delete(ip)
}

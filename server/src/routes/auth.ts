import { Router } from 'express'
import {
  DUMMY_HASH,
  clearLoginFailures,
  createSession,
  destroyOtherSessions,
  destroySession,
  findUserById,
  findUserByUsername,
  hashPassword,
  isLoginBlocked,
  recordLoginFailure,
  requireAuth,
  setUserPassword,
  verifyPassword,
} from '../auth.ts'
import { loginSchema, passwordChangeSchema } from '../schemas.ts'

export const authRouter = Router()

authRouter.post('/login', async (req, res) => {
  const ip = req.ip ?? 'unknown'
  if (isLoginBlocked(ip)) {
    res
      .status(429)
      .json({ error: 'Too many failed attempts. Try again in 15 minutes.' })
    return
  }

  const { username, password } = loginSchema.parse(req.body)
  const user = findUserByUsername(username)
  // Check a password even for unknown users so response time doesn't reveal which exist.
  const ok = await verifyPassword(password, user?.password_hash ?? DUMMY_HASH)
  if (!user || !ok) {
    recordLoginFailure(ip)
    res.status(401).json({ error: 'Wrong username or password' })
    return
  }

  clearLoginFailures(ip)
  createSession(res, user.id)
  res.json({ user: { id: user.id, username: user.username } })
})

authRouter.post('/logout', (req, res) => {
  destroySession(req, res)
  res.status(204).end()
})

authRouter.get('/me', (req, res) => {
  res.json({ user: req.user ?? null })
})

authRouter.post('/password', requireAuth, async (req, res) => {
  const { currentPassword, newPassword } = passwordChangeSchema.parse(req.body)
  const user = findUserById(req.user!.id)!
  if (!(await verifyPassword(currentPassword, user.password_hash))) {
    res.status(400).json({ error: 'Current password is wrong' })
    return
  }
  setUserPassword(user.id, await hashPassword(newPassword))
  destroyOtherSessions(req, user.id)
  res.status(204).end()
})

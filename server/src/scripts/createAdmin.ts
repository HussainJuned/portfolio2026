/**
 * Create an admin account, or reset the password of an existing one.
 *
 *   npm run create-admin -- <username>
 *
 * The password is asked for interactively (or read from ADMIN_PASSWORD) so it never
 * ends up in shell history.
 */
import { createInterface } from 'node:readline/promises'
import { db } from '../db.ts'
import { findUserByUsername, hashPassword } from '../auth.ts'

const username = process.argv[2]?.trim()
if (!username) {
  console.error('Usage: npm run create-admin -- <username>')
  process.exit(1)
}

async function askPassword(): Promise<string> {
  if (process.env.ADMIN_PASSWORD) return process.env.ADMIN_PASSWORD
  const rl = createInterface({ input: process.stdin, output: process.stdout })
  const password = await rl.question('Password (at least 10 characters): ')
  rl.close()
  return password
}

const password = await askPassword()
if (password.length < 10) {
  console.error('Password must be at least 10 characters.')
  process.exit(1)
}

const hash = await hashPassword(password)
const existing = findUserByUsername(username)
if (existing) {
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(
    hash,
    existing.id,
  )
  // Log out everywhere, since this is usually a reset.
  db.prepare('DELETE FROM sessions WHERE user_id = ?').run(existing.id)
  console.log(`Password updated for "${existing.username}".`)
} else {
  db.prepare('INSERT INTO users (username, password_hash) VALUES (?, ?)').run(
    username,
    hash,
  )
  console.log(`Admin "${username}" created.`)
}

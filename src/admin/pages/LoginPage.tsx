import { useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router'
import { errorMessage } from '../../lib/api'
import { useDocumentTitle } from '../../lib/useDocumentTitle'
import { useAuth } from '../authContext'
import { Button, TextField } from '../ui'

export function LoginPage() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const from: string = useLocation().state?.from ?? '/admin'
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  useDocumentTitle('Admin login')

  if (user) return <Navigate to={from} replace />

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await login(username, password)
      navigate(from, { replace: true })
    } catch (err) {
      setError(errorMessage(err))
      setBusy(false)
    }
  }

  return (
    <div className="bg-background text-foreground grid min-h-screen place-items-center px-4 font-sans">
      <form
        onSubmit={submit}
        className="border-border bg-surface flex w-full max-w-sm flex-col gap-5 rounded-2xl border p-8"
      >
        <h1 className="font-display text-2xl font-semibold">
          Admin<span className="text-accent">.</span>
        </h1>
        <TextField
          label="Username"
          value={username}
          onChange={setUsername}
          autoComplete="username"
          required
          autoFocus
        />
        <TextField
          label="Password"
          type="password"
          value={password}
          onChange={setPassword}
          autoComplete="current-password"
          required
        />
        {error && (
          <p role="alert" className="text-sm text-red-700 dark:text-red-400">
            {error}
          </p>
        )}
        <Button type="submit" variant="primary" disabled={busy}>
          {busy ? 'Logging in…' : 'Log in'}
        </Button>
      </form>
    </div>
  )
}

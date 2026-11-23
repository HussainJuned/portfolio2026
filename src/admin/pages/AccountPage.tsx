import { useState, type FormEvent } from 'react'
import { api } from '../../lib/api'
import { useAuth } from '../authContext'
import { Card, PageHeader, SaveBar, TextField } from '../ui'
import { useSave } from '../useSave'

export function AccountPage() {
  const { user } = useAuth()
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const { state, run } = useSave()

  const submit = (e: FormEvent) => {
    e.preventDefault()
    run(async () => {
      if (next !== confirm) throw new Error('The new passwords don’t match')
      await api.post('/auth/password', {
        currentPassword: current,
        newPassword: next,
      })
      setCurrent('')
      setNext('')
      setConfirm('')
    })
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-6">
      <PageHeader
        title="Account"
        description={`Logged in as ${user?.username}.`}
      />
      <Card title="Change password">
        {/* Lets password managers attach the new password to the right account. */}
        <input
          type="text"
          name="username"
          autoComplete="username"
          value={user?.username ?? ''}
          readOnly
          hidden
        />
        <TextField
          label="Current password"
          type="password"
          autoComplete="current-password"
          value={current}
          onChange={setCurrent}
          required
        />
        <TextField
          label="New password"
          hint="At least 10 characters. Other devices are logged out when it changes."
          type="password"
          autoComplete="new-password"
          minLength={10}
          value={next}
          onChange={setNext}
          required
        />
        <TextField
          label="Repeat new password"
          type="password"
          autoComplete="new-password"
          value={confirm}
          onChange={setConfirm}
          required
        />
      </Card>
      <SaveBar
        state={state}
        dirty={!!(current && next && confirm)}
        label="Change password"
      />
    </form>
  )
}

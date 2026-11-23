import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { api, setUnauthorizedHandler } from '../lib/api'
import { AuthContext, type AdminUser } from './authContext'

/** Tracks the admin session (an httpOnly cookie the API sets on login). */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null | undefined>(undefined)

  useEffect(() => {
    api
      .get<{ user: AdminUser | null }>('/auth/me')
      .then((res) => setUser(res.user))
      .catch(() => setUser(null))
    // A request rejected as "not logged in" means the session expired: show the login page.
    setUnauthorizedHandler(() => setUser(null))
    return () => setUnauthorizedHandler(undefined)
  }, [])

  const value = useMemo(
    () => ({
      user,
      login: async (username: string, password: string) => {
        const res = await api.post<{ user: AdminUser }>('/auth/login', {
          username,
          password,
        })
        setUser(res.user)
      },
      logout: async () => {
        await api.post('/auth/logout').catch(() => {})
        setUser(null)
      },
    }),
    [user],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}

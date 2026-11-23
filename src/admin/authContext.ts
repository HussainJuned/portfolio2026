import { createContext, useContext } from 'react'

export type AdminUser = { id: number; username: string }

export type AuthState = {
  /** `undefined` while the session is being checked, `null` when logged out. */
  user: AdminUser | null | undefined
  login: (username: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthState | null>(null)

export function useAuth(): AuthState {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used inside <AuthProvider>')
  return value
}

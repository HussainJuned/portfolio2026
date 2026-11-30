/** Thin wrapper around fetch for the portfolio API (served at /api on the same origin). */

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

/** Called on any 401, so the admin can send the user back to the login page. */
let onUnauthorized: (() => void) | undefined
export function setUnauthorizedHandler(handler: (() => void) | undefined) {
  onUnauthorized = handler
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
): Promise<T> {
  const isForm = body instanceof FormData
  const res = await fetch(`/api${path}`, {
    method,
    credentials: 'same-origin',
    // Always ask the server: a saved answer can be stale (or, from before the API existed at
    // this address, not JSON at all).
    cache: 'no-store',
    headers:
      body !== undefined && !isForm
        ? { 'Content-Type': 'application/json' }
        : undefined,
    body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
  })

  if (!res.ok) {
    const data = await res.json().catch(() => null)
    if (res.status === 401 && !path.startsWith('/auth/')) onUnauthorized?.()
    throw new ApiError(
      res.status,
      data?.error ?? `Request failed (${res.status})`,
    )
  }
  return res.status === 204 ? (undefined as T) : res.json()
}

export const api = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, body),
  put: <T>(path: string, body: unknown) => request<T>('PUT', path, body),
  delete: (path: string) => request<void>('DELETE', path),

  /** Upload one image; resolves to its public URL (e.g. /uploads/abc.jpg). */
  async uploadImage(file: File): Promise<string> {
    const form = new FormData()
    form.append('file', file)
    const { url } = await request<{ url: string }>(
      'POST',
      '/admin/uploads',
      form,
    )
    return url
  },
}

export const errorMessage = (err: unknown) =>
  err instanceof Error ? err.message : 'Something went wrong'

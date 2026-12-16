const BASE = import.meta.env.VITE_API_URL ?? '/api'

// shortcut: token in localStorage (readable by injected scripts); move to an httpOnly cookie if the site ever renders unsanitized HTML
export const token = {
  get: () => localStorage.getItem('token'),
  set: (t: string | null) => (t ? localStorage.setItem('token', t) : localStorage.removeItem('token')),
}

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public errors: Record<string, string[]> = {},
  ) {
    super(message)
  }
}

/** fetch wrapper: JSON or FormData body, Bearer token, throws ApiError (with Laravel's validation `errors`). */
export async function api<T = unknown>(path: string, { method = 'GET', body }: { method?: string; body?: unknown } = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' }
  const t = token.get()
  if (t) headers.Authorization = `Bearer ${t}`
  let payload: BodyInit | undefined
  if (body instanceof FormData) payload = body
  else if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    payload = JSON.stringify(body)
  }

  const res = await fetch(BASE + path, { method, headers, body: payload })
  if (res.status === 401 && path.startsWith('/admin')) {
    token.set(null)
    location.assign('/admin/login')
  }
  const data = res.status === 204 ? null : await res.json().catch(() => null)
  if (!res.ok) throw new ApiError(data?.message ?? res.statusText, res.status, data?.errors)
  return data as T
}

/** Fire-and-forget analytics ping; survives page navigation. */
export function track(path: string) {
  fetch(BASE + path, { method: 'POST', keepalive: true, headers: { Accept: 'application/json' } }).catch(() => {})
}

type FieldDef = { name: string; type?: string }

/** Multipart body for create/update. Files only when a new one was picked; PHP needs POST + _method for multipart updates. */
export function toFormData(values: Record<string, unknown>, fields: FieldDef[], method?: 'PUT') {
  const fd = new FormData()
  if (method) fd.append('_method', method)
  for (const f of fields) {
    const v = values[f.name]
    if (f.type === 'image' || f.type === 'file') {
      if (v instanceof File) fd.append(f.name, v)
    } else {
      fd.append(f.name, v == null ? '' : String(v))
    }
  }
  return fd
}

export const cn = (...classes: (string | false | null | undefined)[]) => classes.filter(Boolean).join(' ')

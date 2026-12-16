const BASE = import.meta.env.VITE_API_URL ?? '/api'

// shortcut: token in localStorage (readable by injected scripts); move to an httpOnly cookie if the site ever renders untrusted HTML
export const token = {
  get: () => localStorage.getItem('token'),
  set: (t) => (t ? localStorage.setItem('token', t) : localStorage.removeItem('token')),
}

/** fetch wrapper: JSON or FormData body, Bearer token, throws Error with Laravel's `errors` on failure. */
export async function api(path, { method = 'GET', body } = {}) {
  const headers = { Accept: 'application/json' }
  if (token.get()) headers.Authorization = `Bearer ${token.get()}`
  if (body && !(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json'
    body = JSON.stringify(body)
  }

  const res = await fetch(BASE + path, { method, headers, body })
  if (res.status === 401 && path.startsWith('/admin')) {
    token.set(null)
    location.assign('/admin/login')
  }
  const data = res.status === 204 ? null : await res.json()
  if (!res.ok) throw Object.assign(new Error(data?.message ?? 'Request failed'), { errors: data?.errors ?? {} })
  return data
}

/** Multipart body for create/update. Files only when a new one was picked; PHP needs POST + _method for multipart updates. */
export function toFormData(values, fields, method) {
  const fd = new FormData()
  if (method) fd.append('_method', method)
  for (const f of fields) {
    const v = values[f.name]
    if (f.type === 'image' || f.type === 'file') {
      if (v instanceof File) fd.append(f.name, v)
    } else {
      fd.append(f.name, v ?? '')
    }
  }
  return fd
}

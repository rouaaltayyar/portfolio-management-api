import { useEffect, useState } from 'react'
import { api } from '../api'

export default function Messages() {
  const [page, setPage] = useState(1)
  const [data, setData] = useState(null)
  const [open, setOpen] = useState(null)

  const load = () => api(`/admin/messages?page=${page}`).then(setData)
  useEffect(() => {
    load()
  }, [page])

  async function show(m) {
    setOpen(await api(`/admin/messages/${m.id}`)) // marks as read
    load()
  }

  async function remove(m) {
    if (!confirm('Delete this message?')) return
    await api(`/admin/messages/${m.id}`, { method: 'DELETE' })
    setOpen(null)
    load()
  }

  if (!data) return <p>Loading…</p>

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Messages</h1>
      {open && (
        <article className="space-y-3 rounded-xl bg-white p-6 shadow-sm">
          <div className="flex justify-between">
            <div>
              <p className="font-semibold">{open.subject || '(no subject)'}</p>
              <p className="text-sm text-slate-500">
                {open.name} · <a href={`mailto:${open.email}`} className="text-indigo-600">{open.email}</a> · {new Date(open.created_at).toLocaleString()}
              </p>
            </div>
            <button onClick={() => setOpen(null)} aria-label="Close" className="text-slate-400 hover:text-slate-700">✕</button>
          </div>
          <p className="whitespace-pre-wrap" dir="auto">{open.body}</p>
          <button onClick={() => remove(open)} className="text-sm text-red-600 hover:underline">Delete</button>
        </article>
      )}
      {data.data.length === 0 ? (
        <p className="text-slate-500">No messages yet.</p>
      ) : (
        <ul className="divide-y rounded-xl bg-white shadow-sm">
          {data.data.map((m) => (
            <li key={m.id}>
              <button onClick={() => show(m)} className="flex w-full items-center gap-4 p-4 text-start hover:bg-slate-50">
                <span className={`h-2 w-2 shrink-0 rounded-full ${m.read_at ? 'bg-transparent' : 'bg-indigo-500'}`} aria-label={m.read_at ? 'Read' : 'Unread'} />
                <span className={`w-40 truncate ${m.read_at ? '' : 'font-semibold'}`}>{m.name}</span>
                <span className="flex-1 truncate text-slate-600">{m.subject || m.body}</span>
                <span className="text-sm text-slate-400">{new Date(m.created_at).toLocaleDateString()}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {data.last_page > 1 && (
        <div className="flex gap-4">
          <button disabled={page === 1} onClick={() => setPage(page - 1)} className="disabled:opacity-40">← Newer</button>
          <span className="text-slate-500">{page} / {data.last_page}</span>
          <button disabled={page === data.last_page} onClick={() => setPage(page + 1)} className="disabled:opacity-40">Older →</button>
        </div>
      )}
    </div>
  )
}

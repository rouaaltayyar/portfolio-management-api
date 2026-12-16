import { useEffect, useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { api, toFormData } from '../api'
import { Field, SaveBar, useForm } from './Field'
import { sections } from './sections'

function ItemForm({ slug, config, item, onSaved, onCancel }) {
  const form = useForm(item ?? { sort_order: 0 })

  async function save(e) {
    e.preventDefault()
    const path = item ? `/admin/${slug}/${item.id}` : `/admin/${slug}`
    const saved = await form.submit(() => api(path, { method: 'POST', body: toFormData(form.values, config.fields, item && 'PUT') }))
    if (saved) onSaved()
  }

  return (
    <form onSubmit={save} className="space-y-5 rounded-xl bg-white p-6 shadow-sm">
      <h2 className="text-lg font-semibold">{item ? 'Edit' : 'Add new'}</h2>
      {config.fields.map((f) => (
        <Field key={f.name} field={f} value={form.values[f.name]} onChange={form.set(f.name)} error={form.errors[f.name]} currentUrl={item?.[`${f.name}_url`]} />
      ))}
      <SaveBar status={form.status} onCancel={onCancel} />
    </form>
  )
}

/** List + add/edit/delete for any section in sections.js. */
export default function CrudPage() {
  const { section: slug } = useParams()
  const config = sections[slug]
  const [items, setItems] = useState(null)
  const [editing, setEditing] = useState(null) // null = closed, {} = new, item = edit

  const load = () => api(`/admin/${slug}`).then(setItems)
  useEffect(() => {
    setItems(null)
    setEditing(null)
    if (config) load()
  }, [slug])

  if (!config) return <Navigate to="/admin/profile" replace />

  async function remove(item) {
    if (!confirm(`Delete "${config.title(item)}"?`)) return
    await api(`/admin/${slug}/${item.id}`, { method: 'DELETE' })
    load()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{config.label}</h1>
        {!editing && (
          <button onClick={() => setEditing({})} className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-500">
            + Add
          </button>
        )}
      </div>

      {editing && (
        <ItemForm
          key={editing.id ?? 'new'}
          slug={slug}
          config={config}
          item={editing.id ? editing : null}
          onCancel={() => setEditing(null)}
          onSaved={() => {
            setEditing(null)
            load()
          }}
        />
      )}

      {!items ? (
        <p>Loading…</p>
      ) : items.length === 0 ? (
        <p className="text-slate-500">Nothing here yet.</p>
      ) : (
        <ul className="divide-y rounded-xl bg-white shadow-sm">
          {items.map((item) => (
            <li key={item.id} className="flex items-center gap-4 p-4">
              {config.image && (item[`${config.image}_url`] ? <img src={item[`${config.image}_url`]} alt="" className="h-12 w-12 rounded-lg object-cover" /> : <div className="h-12 w-12 rounded-lg bg-slate-100" />)}
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{config.title(item)}</p>
                {config.subtitle && <p className="truncate text-sm text-slate-500">{config.subtitle(item)}</p>}
              </div>
              <button onClick={() => setEditing(item)} className="text-indigo-600 hover:underline">
                Edit
              </button>
              <button onClick={() => remove(item)} className="text-red-600 hover:underline">
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

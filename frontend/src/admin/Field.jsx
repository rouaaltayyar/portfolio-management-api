import { useEffect, useState } from 'react'
import ReactQuill, { Quill } from 'react-quill-new'
import 'react-quill-new/dist/quill.snow.css'

// Alignment as inline style: the API's HTML sanitizer keeps style="text-align" but strips Quill's classes.
Quill.register(Quill.import('attributors/style/align'), true)

const toolbar = [
  [{ header: [2, 3, false] }],
  ['bold', 'italic', 'underline', 'strike'],
  [{ color: [] }, { background: [] }],
  [{ list: 'ordered' }, { list: 'bullet' }],
  [{ align: [] }],
  ['link', 'blockquote'],
  ['clean'],
]

export const inputClass = 'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-indigo-500'

function FilePicker({ field, value, currentUrl, onChange }) {
  const [preview, setPreview] = useState(null)
  useEffect(() => {
    if (!(value instanceof File)) return setPreview(null)
    const url = URL.createObjectURL(value)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [value])

  const shown = preview ?? currentUrl
  return (
    <div className="flex items-center gap-4">
      {field.type === 'image' && shown && <img src={shown} alt="" className="h-16 w-16 rounded-lg border object-cover" />}
      {field.type === 'file' && currentUrl && !preview && (
        <a href={currentUrl} target="_blank" rel="noreferrer" className="text-sm text-indigo-600 underline">
          Current file
        </a>
      )}
      <input
        id={field.name}
        type="file"
        accept={field.accept ?? 'image/png,image/jpeg,image/webp,image/gif'}
        onChange={(e) => onChange(e.target.files[0])}
        className="text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:text-indigo-700"
      />
    </div>
  )
}

/** One form field; `type` decides the widget: text (default), url, number, date, email, password, rich, image, file. */
export function Field({ field, value, onChange, error, currentUrl }) {
  let input
  if (field.type === 'rich') {
    input = <ReactQuill id={field.name} theme="snow" value={value ?? ''} onChange={onChange} modules={{ toolbar }} className="bg-white" />
  } else if (field.type === 'image' || field.type === 'file') {
    input = <FilePicker field={field} value={value} currentUrl={currentUrl} onChange={onChange} />
  } else {
    input = <input id={field.name} type={field.type ?? 'text'} value={value ?? ''} onChange={(e) => onChange(e.target.value)} className={inputClass} />
  }

  return (
    <div>
      <label htmlFor={field.name} className="mb-1 block text-sm font-medium text-slate-700">
        {field.label}
        {field.required && <span className="text-red-500"> *</span>}
      </label>
      {input}
      {error && <p className="mt-1 text-sm text-red-600">{error[0]}</p>}
    </div>
  )
}

/** Shared form state for dashboard forms. */
export function useForm(initial) {
  const [values, setValues] = useState(initial)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState(null)
  const set = (name) => (v) => setValues((old) => ({ ...old, [name]: v }))

  async function submit(request) {
    setStatus('saving')
    setErrors({})
    try {
      const res = await request()
      setStatus('saved')
      return res
    } catch (e) {
      setErrors(e.errors)
      setStatus(e.message)
    }
  }

  return { values, setValues, errors, status, set, submit }
}

export function SaveBar({ status, onCancel }) {
  return (
    <div className="flex items-center gap-4">
      <button disabled={status === 'saving'} className="rounded-lg bg-indigo-600 px-5 py-2 font-semibold text-white hover:bg-indigo-500 disabled:opacity-50">
        {status === 'saving' ? 'Saving…' : 'Save'}
      </button>
      {onCancel && (
        <button type="button" onClick={onCancel} className="text-slate-600 hover:underline">
          Cancel
        </button>
      )}
      {status === 'saved' && <span className="text-sm text-emerald-600">Saved ✓</span>}
      {status && !['saving', 'saved'].includes(status) && <span className="text-sm text-red-600">{status}</span>}
    </div>
  )
}

import { FileText, ImagePlus, UploadCloud } from 'lucide-react'
import { useEffect, useState, type DragEvent } from 'react'
import ReactQuill, { Quill } from 'react-quill-new'
import 'react-quill-new/dist/quill.snow.css'
import { Input } from '../components/ui'
import { ApiError, cn } from '../lib/api'
import { useI18n, type Key } from '../lib/i18n'
import { useToast } from '../lib/toast'

// Alignment as inline style: the API's HTML sanitizer keeps style="text-align" but strips Quill's classes.
Quill.register(Quill.import('attributors/style/align') as never, true)

const toolbar = [
  [{ header: [2, 3, false] }],
  ['bold', 'italic', 'underline', 'strike'],
  [{ color: [] }, { background: [] }],
  [{ list: 'ordered' }, { list: 'bullet' }],
  [{ align: [] }],
  ['link', 'blockquote'],
  ['clean'],
]

export type FieldDef = {
  name: string
  type?: 'text' | 'url' | 'number' | 'date' | 'email' | 'password' | 'rich' | 'image' | 'file'
  label?: Key
  hint?: Key
  required?: boolean
  accept?: string
  wide?: boolean // spans both columns in the form grid
}

function FilePicker({ field, value, currentUrl, onChange }: { field: FieldDef; value: unknown; currentUrl?: string | null; onChange: (f: File) => void }) {
  const { t } = useI18n()
  const [preview, setPreview] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const isImage = field.type === 'image'

  useEffect(() => {
    if (!(value instanceof File)) return setPreview(null)
    const url = URL.createObjectURL(value)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [value])

  const drop = (e: DragEvent) => {
    e.preventDefault()
    setDragging(false)
    if (e.dataTransfer.files[0]) onChange(e.dataTransfer.files[0])
  }
  const shown = preview ?? currentUrl

  return (
    <label
      onDragOver={(e) => {
        e.preventDefault()
        setDragging(true)
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={drop}
      className={cn(
        'flex cursor-pointer items-center gap-4 rounded-xl border border-dashed p-4 transition',
        dragging ? 'border-accent bg-accent-soft' : 'border-border-strong hover:border-accent hover:bg-surface',
      )}
    >
      <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-surface-2 text-muted">
        {isImage && shown ? <img src={shown} alt="" className="size-full object-cover" /> : isImage ? <ImagePlus className="size-5" /> : <FileText className="size-5" />}
      </div>
      <div className="min-w-0 text-sm">
        <p className="flex items-center gap-1.5 font-medium">
          <UploadCloud className="size-4 text-accent" />
          {shown ? t('file.replace') : t('file.choose')}
          <span className="font-normal text-muted">{t('file.drop')}</span>
        </p>
        <p className="mt-0.5 truncate text-xs text-muted">
          {value instanceof File ? value.name : isImage ? t('file.image') : t('file.pdf')}
        </p>
        {!isImage && currentUrl && !preview && (
          <a href={currentUrl} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="text-xs text-accent underline">
            {t('file.current')}
          </a>
        )}
      </div>
      <input
        id={field.name}
        type="file"
        className="sr-only"
        accept={field.accept ?? 'image/png,image/jpeg,image/webp,image/gif'}
        onChange={(e) => e.target.files?.[0] && onChange(e.target.files[0])}
      />
    </label>
  )
}

/** One form field; `type` picks the widget. Labels and hints come from the i18n dictionary. */
export function Field({ field, value, onChange, error, currentUrl }: { field: FieldDef; value: unknown; onChange: (v: unknown) => void; error?: string[]; currentUrl?: string | null }) {
  const { t } = useI18n()
  const label = t(field.label ?? (`field.${field.name}` as Key))

  let input
  if (field.type === 'rich') {
    input = <ReactQuill id={field.name} theme="snow" value={(value as string) ?? ''} onChange={onChange} modules={{ toolbar }} />
  } else if (field.type === 'image' || field.type === 'file') {
    input = <FilePicker field={field} value={value} currentUrl={currentUrl} onChange={onChange} />
  } else {
    const ltr = ['url', 'email', 'password', 'number', 'date'].includes(field.type ?? '')
    input = (
      <Input
        id={field.name}
        type={field.type ?? 'text'}
        dir={ltr ? 'ltr' : 'auto'}
        value={(value as string | number | null) ?? ''}
        onChange={(e) => onChange(e.target.value)}
        invalid={!!error}
        className={ltr ? 'text-start rtl:text-end' : ''}
      />
    )
  }

  return (
    <div className={field.wide || field.type === 'rich' || field.type === 'image' || field.type === 'file' ? 'sm:col-span-2' : ''}>
      <label htmlFor={field.name} className="mb-1.5 block text-sm font-medium">
        {label}
        {field.required && <span className="text-danger"> *</span>}
      </label>
      {input}
      {error ? <p className="mt-1.5 text-xs text-danger">{error[0]}</p> : field.hint && <p className="mt-1.5 text-xs text-muted">{t(field.hint)}</p>}
    </div>
  )
}

/** Form state + submit with toasts and Laravel validation errors. */
export function useForm<T extends Record<string, unknown>>(initial: T) {
  const { t } = useI18n()
  const toast = useToast()
  const [values, setValues] = useState<T>(initial)
  const [errors, setErrors] = useState<Record<string, string[]>>({})
  const [saving, setSaving] = useState(false)
  const set = (name: string) => (v: unknown) => setValues((old) => ({ ...old, [name]: v }))

  async function submit<R>(request: () => Promise<R>, success: Key = 'toast.saved'): Promise<R | undefined> {
    setSaving(true)
    setErrors({})
    try {
      const res = await request()
      toast.success(t(success))
      return res
    } catch (e) {
      if (e instanceof ApiError && e.status === 422) {
        setErrors(e.errors)
        toast.error(t('toast.invalid'))
      } else toast.error(t('toast.error'))
    } finally {
      setSaving(false)
    }
  }

  return { values, setValues, errors, saving, set, submit }
}

import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { useConfirm } from '../components/Confirm'
import { Button, Card, Modal, Skeleton } from '../components/ui'
import { api, toFormData } from '../lib/api'
import { useI18n } from '../lib/i18n'
import { useToast } from '../lib/toast'
import type { Item } from '../lib/types'
import { Field, useForm } from './fields'
import { PageHeader, useDashboard } from './Layout'
import { sectionDesc, sectionLabel, sections, type SectionConfig } from './sections'

function ItemForm({ slug, config, item, onDone }: { slug: string; config: SectionConfig; item: Item | null; onDone: (saved: boolean) => void }) {
  const { t } = useI18n()
  const form = useForm<Record<string, unknown>>(item ?? { sort_order: 0 })

  async function save(e: FormEvent) {
    e.preventDefault()
    const path = item ? `/admin/${slug}/${item.id}` : `/admin/${slug}`
    const saved = await form.submit(
      () => api(path, { method: 'POST', body: toFormData(form.values, config.fields, item ? 'PUT' : undefined) }),
      item ? 'toast.saved' : 'toast.created',
    )
    if (saved) onDone(true)
  }

  return (
    <form onSubmit={save}>
      <div className="grid gap-5 p-6 sm:grid-cols-2">
        {config.fields.map((f) => (
          <Field
            key={f.name}
            field={f}
            value={form.values[f.name]}
            onChange={form.set(f.name)}
            error={form.errors[f.name]}
            currentUrl={item?.[`${f.name}_url`] as string | null | undefined}
          />
        ))}
      </div>
      <footer className="sticky bottom-0 flex justify-end gap-2 border-t border-border bg-surface px-6 py-4">
        <Button type="button" variant="secondary" onClick={() => onDone(false)}>
          {t('common.cancel')}
        </Button>
        <Button type="submit" loading={form.saving}>
          {form.saving ? t('common.saving') : t('common.save')}
        </Button>
      </footer>
    </form>
  )
}

/** List + add/edit (modal) + delete for any section in sections.ts. */
export default function CrudPage() {
  const { section: slug = '' } = useParams()
  const config = sections[slug]
  const { t } = useI18n()
  const toast = useToast()
  const confirm = useConfirm()
  const { refreshStats } = useDashboard()
  const [items, setItems] = useState<Item[] | null>(null)
  const [editing, setEditing] = useState<Item | 'new' | null>(null)

  const load = () => api<Item[]>(`/admin/${slug}`).then(setItems)

  useEffect(() => {
    setItems(null)
    setEditing(null)
    if (config) load()
  }, [slug])

  if (!config) return <Navigate to="/admin" replace />

  async function remove(item: Item) {
    if (!(await confirm(t('common.confirmDelete'), t('common.confirmDeleteBody', { name: config.title(item) })))) return
    try {
      await api(`/admin/${slug}/${item.id}`, { method: 'DELETE' })
      toast.success(t('toast.deleted'))
      load()
      refreshStats()
    } catch {
      toast.error(t('toast.error'))
    }
  }

  const Icon = config.icon

  return (
    <>
      <PageHeader
        title={t(sectionLabel(slug))}
        subtitle={t(sectionDesc(slug))}
        action={
          <Button onClick={() => setEditing('new')}>
            <Plus className="size-4" /> {t('common.add')}
          </Button>
        }
      />

      {!items ? (
        <div className="space-y-2">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-[72px] rounded-2xl" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <Card className="flex flex-col items-center px-6 py-16 text-center">
          <div className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-surface-2 text-muted">
            <Icon className="size-5" />
          </div>
          <h2 className="font-medium">{t('crud.emptyTitle')}</h2>
          <p className="mb-6 mt-1 max-w-sm text-sm text-muted">{t('crud.emptyBody')}</p>
          <Button variant="secondary" onClick={() => setEditing('new')}>
            <Plus className="size-4" /> {t('common.add')}
          </Button>
        </Card>
      ) : (
        <Card className="divide-y divide-border overflow-hidden">
          {items.map((item) => {
            const img = config.image ? (item[`${config.image}_url`] as string | null) : null
            return (
              <div key={item.id} className="group flex items-center gap-4 bg-bg px-4 py-3 transition-colors hover:bg-surface">
                {config.image &&
                  (img ? (
                    <img src={img} alt="" className="size-12 shrink-0 rounded-lg border border-border object-cover" />
                  ) : (
                    <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-surface-2 text-muted">
                      <Icon className="size-4" />
                    </div>
                  ))}
                <button onClick={() => setEditing(item)} className="min-w-0 flex-1 text-start">
                  <p className="truncate font-medium">{config.title(item)}</p>
                  {config.subtitle?.(item) && (
                    <p className="truncate text-sm text-muted">
                      <bdi>{config.subtitle(item)}</bdi>
                    </p>
                  )}
                </button>
                <div className="flex gap-1 opacity-100 transition md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100">
                  <button onClick={() => setEditing(item)} aria-label={t('common.edit')} title={t('common.edit')} className="rounded-lg p-2 text-muted hover:bg-surface-2 hover:text-fg">
                    <Pencil className="size-4" />
                  </button>
                  <button onClick={() => remove(item)} aria-label={t('common.delete')} title={t('common.delete')} className="rounded-lg p-2 text-muted hover:bg-danger/10 hover:text-danger">
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
            )
          })}
        </Card>
      )}

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing === 'new' ? t('crud.new') : t('crud.editing')} size="lg">
        {editing && (
          <ItemForm
            key={editing === 'new' ? 'new' : editing.id}
            slug={slug}
            config={config}
            item={editing === 'new' ? null : editing}
            onDone={(saved) => {
              setEditing(null)
              if (saved) {
                load()
                refreshStats()
              }
            }}
          />
        )}
      </Modal>
    </>
  )
}

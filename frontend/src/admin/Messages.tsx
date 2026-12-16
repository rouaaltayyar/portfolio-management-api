import { ChevronLeft, ChevronRight, Inbox, Mail, Reply, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useConfirm } from '../components/Confirm'
import { ButtonLink, Card, IconButton, Skeleton } from '../components/ui'
import { api, cn } from '../lib/api'
import { useI18n } from '../lib/i18n'
import { useToast } from '../lib/toast'
import type { Message, Paginated } from '../lib/types'
import { PageHeader, useDashboard } from './Layout'

export default function Messages() {
  const { t, formatDate } = useI18n()
  const toast = useToast()
  const confirm = useConfirm()
  const { refreshStats } = useDashboard()
  const [page, setPage] = useState(1)
  const [data, setData] = useState<Paginated<Message> | null>(null)
  const [open, setOpen] = useState<Message | null>(null)

  const load = () => api<Paginated<Message>>(`/admin/messages?page=${page}`).then(setData)
  useEffect(() => {
    load()
  }, [page])

  async function show(m: Message) {
    setOpen(m)
    if (!m.read_at) {
      setOpen(await api<Message>(`/admin/messages/${m.id}`)) // marks as read
      load()
      refreshStats()
    }
  }

  async function remove(m: Message) {
    if (!(await confirm(t('common.confirmDelete'), t('common.confirmDeleteBody', { name: m.subject || m.name })))) return
    await api(`/admin/messages/${m.id}`, { method: 'DELETE' })
    toast.success(t('toast.deleted'))
    setOpen(null)
    load()
    refreshStats()
  }

  return (
    <>
      <PageHeader title={t('messages.title')} subtitle={t('messages.subtitle')} />
      {!data ? (
        <Skeleton className="h-96 rounded-2xl" />
      ) : data.data.length === 0 ? (
        <Card className="flex flex-col items-center px-6 py-16 text-center">
          <Inbox className="mb-4 size-6 text-muted" />
          <p className="text-sm text-muted">{t('messages.empty')}</p>
        </Card>
      ) : (
        <Card className="grid overflow-hidden lg:h-[600px] lg:grid-cols-[340px_1fr]">
          <div className={cn('flex min-h-0 flex-col border-border lg:border-e', open && 'hidden lg:flex')}>
            <ul className="flex-1 divide-y divide-border overflow-y-auto">
              {data.data.map((m) => (
                <li key={m.id}>
                  <button onClick={() => show(m)} className={cn('w-full px-4 py-3.5 text-start transition-colors hover:bg-surface-2', open?.id === m.id ? 'bg-surface-2' : 'bg-bg')}>
                    <div className="mb-0.5 flex items-center gap-2">
                      {!m.read_at && <span className="size-2 shrink-0 rounded-full bg-accent" aria-label="unread" />}
                      <span className={cn('flex-1 truncate text-sm', !m.read_at && 'font-semibold')}>{m.name}</span>
                      <span className="shrink-0 text-xs text-muted">{formatDate(m.created_at)}</span>
                    </div>
                    <p dir="auto" className="truncate text-sm text-muted">
                      {m.subject || m.body}
                    </p>
                  </button>
                </li>
              ))}
            </ul>
            {data.last_page > 1 && (
              <div className="flex items-center justify-between border-t border-border px-4 py-2 text-sm">
                <IconButton label={t('messages.newer')} disabled={page === 1} onClick={() => setPage(page - 1)} className="disabled:opacity-30">
                  <ChevronLeft className="size-4 rtl:-scale-x-100" />
                </IconButton>
                <span className="text-muted">
                  {page} / {data.last_page}
                </span>
                <IconButton label={t('messages.older')} disabled={page === data.last_page} onClick={() => setPage(page + 1)} className="disabled:opacity-30">
                  <ChevronRight className="size-4 rtl:-scale-x-100" />
                </IconButton>
              </div>
            )}
          </div>

          {open ? (
            <article className="flex min-h-0 flex-col">
              <header className="flex items-start justify-between gap-4 border-b border-border p-6">
                <div className="min-w-0">
                  <button onClick={() => setOpen(null)} className="mb-3 flex items-center gap-1 text-sm text-muted hover:text-fg lg:hidden">
                    <ChevronLeft className="size-4 rtl:-scale-x-100" /> {t('messages.title')}
                  </button>
                  <h2 dir="auto" className="text-lg font-semibold tracking-tight">
                    {open.subject || t('messages.noSubject')}
                  </h2>
                  <p className="mt-1 text-sm text-muted">
                    {open.name} · <span dir="ltr">{open.email}</span> · {formatDate(open.created_at)}
                  </p>
                </div>
                <IconButton label={t('common.delete')} onClick={() => remove(open)} className="hover:bg-danger/10 hover:text-danger">
                  <Trash2 className="size-4" />
                </IconButton>
              </header>
              <p dir="auto" className="flex-1 overflow-y-auto whitespace-pre-wrap p-6 leading-relaxed">
                {open.body}
              </p>
              <footer className="border-t border-border p-4">
                <ButtonLink href={`mailto:${open.email}?subject=${encodeURIComponent('Re: ' + (open.subject ?? ''))}`} variant="secondary">
                  <Reply className="size-4 rtl:-scale-x-100" /> {t('messages.reply')}
                </ButtonLink>
              </footer>
            </article>
          ) : (
            <div className="hidden flex-col items-center justify-center gap-3 text-sm text-muted lg:flex">
              <Mail className="size-6" />
              {t('messages.select')}
            </div>
          )}
        </Card>
      )}
    </>
  )
}

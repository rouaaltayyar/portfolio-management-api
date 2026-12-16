import { ExternalLink, Inbox, LayoutDashboard, LogOut, Menu, Settings, UserRound, X, type LucideIcon } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Navigate, NavLink, Outlet, useLocation, useNavigate, useOutletContext } from 'react-router-dom'
import { LangToggle, ThemeToggle } from '../components/Toggles'
import { api, cn, token } from '../lib/api'
import { useI18n, type Key } from '../lib/i18n'
import type { Stats } from '../lib/types'
import { sectionLabel, sections } from './sections'

type Ctx = { stats: Stats | null; refreshStats: () => void }
export const useDashboard = () => useOutletContext<Ctx>()

type Link = { to: string; label: Key; icon: LucideIcon; badge?: number }

function NavItem({ to, label, icon: Icon, badge, onClick }: Link & { onClick: () => void }) {
  const { t } = useI18n()
  return (
    <NavLink
      to={to}
      end
      onClick={onClick}
      className={({ isActive }) =>
        cn('flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors', isActive ? 'bg-surface-2 font-medium text-fg' : 'text-muted hover:bg-surface-2/60 hover:text-fg')
      }
    >
      <Icon className="size-4" />
      <span className="flex-1">{t(label)}</span>
      {!!badge && <span className="rounded-full bg-accent px-1.5 py-0.5 text-[10px] font-semibold leading-none text-accent-fg">{badge}</span>}
    </NavLink>
  )
}

export default function Layout() {
  const { t } = useI18n()
  const navigate = useNavigate()
  const location = useLocation()
  const [stats, setStats] = useState<Stats | null>(null)
  const [open, setOpen] = useState(false)
  const refreshStats = () => void api<Stats>('/admin/stats').then(setStats).catch(() => {})

  useEffect(() => {
    if (token.get()) refreshStats()
  }, [])
  useEffect(() => setOpen(false), [location.pathname])

  if (!token.get()) return <Navigate to="/admin/login" replace />

  async function logout() {
    await api('/admin/logout', { method: 'POST' }).catch(() => {})
    token.set(null)
    navigate('/admin/login')
  }

  const groups: { title?: Key; links: Link[] }[] = [
    {
      links: [
        { to: '/admin', label: 'nav.overview', icon: LayoutDashboard },
        { to: '/admin/messages', label: 'nav.messages', icon: Inbox, badge: stats?.messages.unread },
        { to: '/admin/profile', label: 'nav.profile', icon: UserRound },
      ],
    },
    { title: 'nav.content', links: Object.entries(sections).map(([slug, s]) => ({ to: `/admin/${slug}`, label: sectionLabel(slug), icon: s.icon })) },
    { title: 'nav.settings', links: [{ to: '/admin/account', label: 'nav.account', icon: Settings }] },
  ]

  const sidebar = (
    <aside className="flex h-full w-64 flex-col border-e border-border bg-surface">
      <div className="flex h-16 items-center justify-between gap-2 px-5">
        <span className="flex items-center gap-2 font-semibold tracking-tight">
          <span className="flex size-7 items-center justify-center rounded-lg bg-fg text-xs font-bold text-bg">P</span>
          {t('admin.title')}
        </span>
        <button onClick={() => setOpen(false)} className="rounded-lg p-1.5 text-muted hover:bg-surface-2 md:hidden" aria-label={t('common.close')}>
          <X className="size-4" />
        </button>
      </div>
      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-2">
        {groups.map((g, i) => (
          <div key={i}>
            {g.title && <p className="mb-2 px-3 text-xs font-medium uppercase tracking-wider text-muted/70">{t(g.title)}</p>}
            <div className="space-y-0.5">
              {g.links.map((l) => (
                <NavItem key={l.to} {...l} onClick={() => setOpen(false)} />
              ))}
            </div>
          </div>
        ))}
      </nav>
      <div className="space-y-0.5 border-t border-border p-3">
        <a href="/" target="_blank" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted hover:bg-surface-2 hover:text-fg">
          <ExternalLink className="size-4" /> {t('admin.viewSite')}
        </a>
        <button onClick={logout} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted hover:bg-surface-2 hover:text-fg">
          <LogOut className="size-4 rtl:-scale-x-100" /> {t('admin.logout')}
        </button>
      </div>
    </aside>
  )

  return (
    <div className="flex min-h-screen">
      <div className="sticky top-0 hidden h-screen md:block">{sidebar}</div>
      {open && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          {sidebar}
          <button className="flex-1 bg-black/40" aria-label={t('common.close')} onClick={() => setOpen(false)} />
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-bg/80 px-4 backdrop-blur md:justify-end md:px-8">
          <button onClick={() => setOpen(true)} className="rounded-lg p-2 text-muted hover:bg-surface-2 md:hidden" aria-label={t('admin.menu')}>
            <Menu className="size-5" />
          </button>
          <div className="flex items-center gap-1">
            <LangToggle />
            <ThemeToggle />
          </div>
        </header>
        <main className="flex-1 px-4 py-8 md:px-8 md:py-10">
          <div className="mx-auto max-w-5xl">
            <Outlet context={{ stats, refreshStats } satisfies Ctx} />
          </div>
        </main>
      </div>
    </div>
  )
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

import { Eye, Inbox, Layers, MousePointerClick, TrendingUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card, Skeleton } from '../components/ui'
import { useI18n } from '../lib/i18n'
import { PageHeader, useDashboard } from './Layout'
import { sectionLabel, sections } from './sections'

export default function Overview() {
  const { t, formatDate } = useI18n()
  const { stats } = useDashboard()

  if (!stats)
    return (
      <>
        <PageHeader title={t('overview.title')} subtitle={t('overview.subtitle')} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
        <Skeleton className="mt-4 h-64 rounded-2xl" />
      </>
    )

  const days = stats.views.last_30_days
  const last30 = days.reduce((sum, d) => sum + d.views, 0)
  const max = Math.max(1, ...days.map((d) => d.views))
  const maxClicks = Math.max(1, ...stats.top_projects.map((p) => p.clicks))

  const cards = [
    { label: t('overview.totalViews'), value: stats.views.total, icon: Eye },
    { label: t('overview.views30'), value: last30, icon: TrendingUp },
    { label: t('overview.unread'), value: stats.messages.unread, icon: Inbox, to: '/admin/messages' },
    { label: t('overview.projects'), value: stats.counts.projects, icon: Layers, to: '/admin/projects' },
  ]

  const counts: Record<string, number> = { ...stats.counts, 'social-links': stats.counts.social_links }

  return (
    <>
      <PageHeader title={t('overview.title')} subtitle={t('overview.subtitle')} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, to }) => {
          const body = (
            <Card className="h-full p-5 transition hover:border-border-strong">
              <div className="mb-4 flex items-center justify-between text-muted">
                <span className="text-sm">{label}</span>
                <Icon className="size-4" />
              </div>
              <p className="text-3xl font-semibold tracking-tight">{value.toLocaleString('en')}</p>
            </Card>
          )
          return to ? (
            <Link key={label} to={to}>
              {body}
            </Link>
          ) : (
            <div key={label}>{body}</div>
          )
        })}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <Card className="p-6">
          <h2 className="mb-6 text-sm font-medium">{t('overview.chart')}</h2>
          {/* Chart reads left-to-right as time in both languages. */}
          <div dir="ltr" className="flex h-48 items-end gap-1" role="img" aria-label={t('overview.views30')}>
            {days.map((d) => (
              <div key={d.date} className="group relative flex h-full flex-1 items-end">
                <div className="w-full rounded-t bg-accent/80 transition group-hover:bg-accent" style={{ height: `${Math.max(2, (d.views / max) * 100)}%`, opacity: d.views ? 1 : 0.25 }} />
                <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-fg px-2 py-1 text-xs text-bg group-hover:block">
                  {t('overview.chartTip', { n: d.views, date: formatDate(d.date) })}
                </span>
              </div>
            ))}
          </div>
          <div dir="ltr" className="mt-2 flex justify-between font-mono text-[10px] text-muted rtl:font-sans">
            <span>{formatDate(days[0].date)}</span>
            <span>{formatDate(days[days.length - 1].date)}</span>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="mb-6 flex items-center gap-2 text-sm font-medium">
            <MousePointerClick className="size-4 text-muted" /> {t('overview.topProjects')}
          </h2>
          {stats.top_projects.every((p) => !p.clicks) ? (
            <p className="text-sm text-muted">{t('overview.noClicks')}</p>
          ) : (
            <ul className="space-y-4">
              {stats.top_projects
                .filter((p) => p.clicks)
                .map((p) => (
                  <li key={p.id}>
                    <div className="mb-1.5 flex justify-between gap-2 text-sm">
                      <span className="truncate">{p.title}</span>
                      <span className="shrink-0 text-muted">{t('overview.clicks', { n: p.clicks })}</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
                      <div className="h-full rounded-full bg-accent" style={{ width: `${(p.clicks / maxClicks) * 100}%` }} />
                    </div>
                  </li>
                ))}
            </ul>
          )}
        </Card>
      </div>

      <h2 className="mb-4 mt-10 text-sm font-medium text-muted">{t('overview.content')}</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {Object.entries(sections).map(([slug, s]) => (
          <Link key={slug} to={`/admin/${slug}`} className="flex items-center gap-3 rounded-xl border border-border p-4 transition hover:border-border-strong hover:bg-surface">
            <s.icon className="size-4 text-muted" />
            <span className="flex-1 text-sm">{t(sectionLabel(slug))}</span>
            <span className="font-mono text-sm text-muted">{counts[slug] ?? 0}</span>
          </Link>
        ))}
      </div>
    </>
  )
}

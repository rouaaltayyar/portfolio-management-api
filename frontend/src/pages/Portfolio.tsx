import { ArrowUp, Download, Menu, X } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { LangToggle, ThemeToggle } from '../components/Toggles'
import { Button, ButtonLink, Skeleton } from '../components/ui'
import { api, track } from '../lib/api'
import { useI18n, type Key } from '../lib/i18n'
import type { Portfolio as Data } from '../lib/types'
import { About, Contact, Projects, Resume, Rich, Services, Skills, SocialLinks, Testimonials } from './sections'

function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-6 pt-40" aria-busy="true">
      <Skeleton className="mb-6 h-6 w-48 rounded-full" />
      <Skeleton className="mb-4 h-16 w-3/4" />
      <Skeleton className="mb-10 h-6 w-1/2" />
      <div className="flex gap-3">
        <Skeleton className="h-12 w-36 rounded-xl" />
        <Skeleton className="h-12 w-36 rounded-xl" />
      </div>
    </div>
  )
}

/** Hero visual when there is no photo: the owner's data as the API actually serves it. */
function ApiCard({ data }: { data: Data }) {
  const p = data.profile
  const json: [string, string][] = [
    ['name', JSON.stringify(p.full_name)],
    ['role', JSON.stringify(p.job_title)],
    ['stack', JSON.stringify(data.skills.slice(0, 3).map((s) => s.name)).replace(/,/g, ', ')],
    ['projects', String(data.projects.length)],
    ['available', 'true'],
  ]
  return (
    <div dir="ltr" className="relative hidden w-[26rem] md:block" aria-hidden="true">
      <div className="absolute -inset-6 rounded-[2rem] bg-accent/10 blur-2xl" />
      <div className="relative overflow-hidden rounded-2xl border border-border bg-bg/80 shadow-2xl shadow-black/5 backdrop-blur">
        <div className="flex items-center gap-2 border-b border-border px-4 py-3">
          <span className="size-2.5 rounded-full bg-border-strong" />
          <span className="size-2.5 rounded-full bg-border-strong" />
          <span className="size-2.5 rounded-full bg-border-strong" />
          <span className="ms-3 font-mono text-xs text-muted">
            <span className="text-success">GET</span> /api/portfolio
          </span>
          <span className="ms-auto rounded-md bg-success/10 px-1.5 py-0.5 font-mono text-[10px] font-medium text-success">200 OK</span>
        </div>
        <pre className="overflow-hidden p-5 font-mono text-[13px] leading-6">
          <span className="text-muted">{'{'}</span>
          {json.map(([k, v], i) => (
            <span key={k} className="block ps-4">
              <span className="text-accent">"{k}"</span>
              <span className="text-muted">: </span>
              <span className={v === 'true' || /^\d/.test(v) ? 'text-success' : 'text-fg'}>{v}</span>
              {i < json.length - 1 && <span className="text-muted">,</span>}
            </span>
          ))}
          <span className="text-muted">{'}'}</span>
        </pre>
      </div>
    </div>
  )
}

export default function Portfolio() {
  const { t } = useI18n()
  const [data, setData] = useState<Data | null>(null)
  const [failed, setFailed] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  const load = () => {
    setFailed(false)
    api<Data>('/portfolio')
      .then(setData)
      .catch(() => setFailed(true))
  }

  useEffect(() => {
    load()
    // One visit per browser session, not per reload.
    if (!sessionStorage.getItem('visited')) {
      sessionStorage.setItem('visited', '1')
      track('/views')
    }
  }, [])

  useEffect(() => {
    if (data?.profile.full_name) document.title = data.profile.job_title ? `${data.profile.full_name} — ${data.profile.job_title}` : data.profile.full_name
  }, [data])

  if (failed)
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
        <p className="text-muted">{t('portfolio.loadError')}</p>
        <Button variant="secondary" onClick={load}>
          {t('common.retry')}
        </Button>
      </div>
    )
  if (!data) return <Loading />

  const { profile: p, services, skills, projects, experiences, educations, testimonials, social_links } = data

  // Sections in page order; empty ones are hidden and numbering stays continuous.
  const sections = [
    { id: 'about', label: 'nav.about', show: !!p.about, render: (i: number) => <About key="about" data={data} index={i} /> },
    { id: 'services', label: 'nav.services', show: services.length > 0, render: (i: number) => <Services key="services" items={services} index={i} /> },
    { id: 'projects', label: 'nav.projects', show: projects.length > 0, render: (i: number) => <Projects key="projects" items={projects} index={i} /> },
    { id: 'skills', label: 'nav.skills', show: skills.length > 0, render: (i: number) => <Skills key="skills" items={skills} index={i} /> },
    {
      id: 'resume',
      label: 'nav.resume',
      show: experiences.length + educations.length > 0,
      render: (i: number) => <Resume key="resume" experiences={experiences} educations={educations} index={i} />,
    },
    { id: 'testimonials', label: 'nav.testimonials', show: testimonials.length > 0, render: (i: number) => <Testimonials key="testimonials" items={testimonials} index={i} /> },
    { id: 'contact', label: 'nav.contact', show: true, render: (i: number) => <Contact key="contact" data={data} index={i} /> },
  ].filter((s) => s.show) as { id: string; label: Key; render: (i: number) => ReactNode }[]

  const stats = [
    { value: p.years_of_experience, label: t('stats.years'), suffix: '+' },
    { value: projects.length || null, label: t('stats.projects') },
    { value: skills.length || null, label: t('stats.skills') },
  ].filter((s) => s.value)

  const navLinks = sections.filter((s) => s.id !== 'contact')

  return (
    <div className="min-h-screen">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-fg focus:px-4 focus:py-2 focus:text-bg">
        Skip to content
      </a>

      <header className="fixed inset-x-0 top-0 z-40 border-b border-border/60 bg-bg/70 backdrop-blur-xl">
        <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-6">
          <a href="#top" dir="auto" className="min-w-0 truncate font-semibold tracking-tight">
            {p.full_name}
          </a>
          <ul className="hidden items-center gap-1 text-sm md:flex">
            {navLinks.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="rounded-lg px-3 py-2 text-muted transition-colors hover:text-fg">
                  {t(s.label)}
                </a>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-1">
            <LangToggle />
            <ThemeToggle />
            <span className="ms-2 hidden sm:block">
              <ButtonLink href="#contact" size="sm">
                {t('hero.cta')}
              </ButtonLink>
            </span>
            <button onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-label={t('nav.menu')} className="flex size-9 items-center justify-center rounded-lg text-muted hover:bg-surface-2 md:hidden">
              {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </nav>
        {menuOpen && (
          <ul className="border-t border-border px-6 py-3 md:hidden">
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} onClick={() => setMenuOpen(false)} className="block rounded-lg px-3 py-3 text-muted hover:bg-surface-2 hover:text-fg">
                  {t(s.label)}
                </a>
              </li>
            ))}
          </ul>
        )}
      </header>

      <main id="main">
        <section id="top" className="relative overflow-hidden">
          <div className="bg-grid absolute inset-0 -z-10" aria-hidden="true" />
          <div className="absolute start-1/2 top-0 -z-10 h-[400px] w-[700px] -translate-x-1/2 rounded-full bg-accent/15 blur-[120px] rtl:translate-x-1/2" aria-hidden="true" />

          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-16 px-6 pb-24 pt-36 md:grid-cols-[1fr_auto] md:pb-32 md:pt-44">
            <div>
              <p className="mb-8 inline-flex items-center gap-2 rounded-full border border-border bg-bg/60 px-3 py-1.5 text-xs font-medium text-muted backdrop-blur">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60" />
                  <span className="relative inline-flex size-2 rounded-full bg-success" />
                </span>
                {t('hero.available')}
              </p>
              <h1 className="mb-4 text-5xl font-semibold tracking-tighter md:text-7xl">{p.full_name}</h1>
              {p.job_title && <p className="mb-6 text-xl font-medium text-accent md:text-2xl">{p.job_title}</p>}
              <Rich html={p.headline} className="mb-10 max-w-xl text-lg leading-relaxed text-muted" />
              <div className="flex flex-wrap items-center gap-3">
                <ButtonLink href="#contact" size="lg">
                  {t('hero.cta')}
                </ButtonLink>
                {p.cv_url && (
                  <ButtonLink href={p.cv_url} target="_blank" rel="noreferrer" variant="secondary" size="lg">
                    <Download className="size-4" />
                    {t('hero.cv')}
                  </ButtonLink>
                )}
              </div>
              {social_links.length > 0 && <SocialLinks links={social_links} className="mt-10" />}
            </div>

            {p.avatar_url ? (
              <div className="relative mx-auto md:mx-0">
                <div className="absolute -inset-4 rounded-[2.5rem] bg-gradient-to-br from-accent/30 to-transparent blur-2xl" aria-hidden="true" />
                <img src={p.avatar_url} alt={p.full_name ?? ''} className="relative size-64 rounded-[2rem] border border-border object-cover md:size-80" />
              </div>
            ) : (
              <ApiCard data={data} />
            )}
          </div>

          {stats.length > 0 && (
            <div className="border-t border-border">
              <dl className="mx-auto grid max-w-6xl divide-x divide-border px-6" style={{ gridTemplateColumns: `repeat(${stats.length}, minmax(0, 1fr))` }}>
                {stats.map((s) => (
                  <div key={s.label} className="px-3 py-6 first:ps-0 sm:px-8 sm:py-8">
                    <dt className="text-xs text-muted sm:text-sm">{s.label}</dt>
                    <dd className="mt-1 text-2xl font-semibold tracking-tight sm:text-4xl">
                      {s.value}
                      {s.suffix}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </section>

        {sections.map((s, i) => s.render(i + 1))}
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-10 text-sm text-muted sm:flex-row">
          <p>
            © {new Date().getFullYear()} {p.full_name} · {t('footer.built')}
          </p>
          <a href="#top" className="inline-flex items-center gap-1.5 hover:text-fg">
            <ArrowUp className="size-4" /> {t('footer.top')}
          </a>
        </div>
      </footer>
    </div>
  )
}

import { ArrowUpRight, Briefcase, Code2, GraduationCap, Mail, MapPin, Phone, Quote, Send } from 'lucide-react'
import { useState, type FormEvent, type ReactNode } from 'react'
import { BrandIcon } from '../components/BrandIcon'
import { Reveal } from '../components/Reveal'
import { Button, Card, Input, Textarea } from '../components/ui'
import { api, ApiError, track } from '../lib/api'
import { useI18n, type Key } from '../lib/i18n'
import { useToast } from '../lib/toast'
import type { Education, Experience, Portfolio, Project, Service, Skill, SocialLink, Testimonial } from '../lib/types'

// HTML fields are sanitized by the API (HTMLPurifier) before they are stored.
export const Rich = ({ html, className = '' }: { html: string | null; className?: string }) =>
  html ? <div className={`rich ${className}`} dangerouslySetInnerHTML={{ __html: html }} /> : null

export function Section({ id, index, eyebrow, title, children }: { id: string; index: number; eyebrow: Key; title: Key; children: ReactNode }) {
  const { t } = useI18n()
  return (
    <section id={id} className="scroll-mt-20 border-t border-border">
      <div className="mx-auto max-w-6xl px-6 py-24 md:py-32">
        <Reveal>
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-accent rtl:font-sans rtl:text-sm rtl:tracking-normal">
            {String(index).padStart(2, '0')} — {t(eyebrow)}
          </p>
          <h2 className="mb-14 max-w-2xl text-3xl font-semibold tracking-tight md:text-5xl">{t(title)}</h2>
        </Reveal>
        {children}
      </div>
    </section>
  )
}

export function SocialLinks({ links, className = '' }: { links: SocialLink[]; className?: string }) {
  return (
    <ul className={`flex flex-wrap gap-2 ${className}`}>
      {links.map((s) => (
        <li key={s.id}>
          <a
            href={s.url}
            target="_blank"
            rel="noreferrer"
            aria-label={s.platform}
            title={s.platform}
            className="flex size-10 items-center justify-center rounded-xl border border-border text-muted transition hover:border-border-strong hover:text-fg"
          >
            <BrandIcon platform={s.platform} />
          </a>
        </li>
      ))}
    </ul>
  )
}

export function About({ data, index }: { data: Portfolio; index: number }) {
  const { t } = useI18n()
  const p = data.profile
  const facts = [
    { icon: Briefcase, label: t('about.experience'), value: p.years_of_experience != null && t('about.years', { n: p.years_of_experience }) },
    { icon: Mail, label: t('about.email'), value: p.email, href: p.email && `mailto:${p.email}` },
    { icon: Phone, label: t('about.phone'), value: p.phone, href: p.phone && `tel:${p.phone}` },
    { icon: MapPin, label: t('about.location'), value: p.address },
  ].filter((f) => f.value)

  return (
    <Section id="about" index={index} eyebrow="nav.about" title="about.title">
      <div className="grid grid-cols-1 gap-12 md:grid-cols-[1.6fr_1fr]">
        <Reveal>
          <Rich html={p.about} className="text-lg leading-relaxed text-muted md:text-xl" />
        </Reveal>
        {facts.length > 0 && (
          <Reveal delay={100}>
            <Card className="divide-y divide-border">
              {facts.map(({ icon: Icon, label, value, href }) => (
                <div key={label} className="flex items-center gap-4 p-5">
                  <div className="flex size-10 items-center justify-center rounded-xl bg-surface-2 text-muted">
                    <Icon className="size-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-muted">{label}</p>
                    {href ? (
                      <a href={href} dir="ltr" className="block truncate font-medium hover:text-accent">
                        {value}
                      </a>
                    ) : (
                      <p className="truncate font-medium">{value}</p>
                    )}
                  </div>
                </div>
              ))}
            </Card>
          </Reveal>
        )}
      </div>
    </Section>
  )
}

export function Services({ items, index }: { items: Service[]; index: number }) {
  return (
    <Section id="services" index={index} eyebrow="nav.services" title="services.title">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((s, i) => (
          <Reveal key={s.id} delay={i * 60}>
            <article className="group h-full rounded-2xl border border-border bg-surface p-8 transition hover:border-border-strong">
              <div className="mb-6 flex size-12 items-center justify-center rounded-xl border border-border bg-surface transition group-hover:border-accent/40">
                {s.icon_url ? <img src={s.icon_url} alt="" className="size-6 object-contain" /> : <Code2 className="size-5 text-accent" />}
              </div>
              <h3 className="mb-3 text-lg font-semibold tracking-tight">{s.title}</h3>
              <Rich html={s.description} className="text-sm leading-relaxed text-muted" />
            </article>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}

export function Skills({ items, index }: { items: Skill[]; index: number }) {
  const { t } = useI18n()
  const groups = Object.entries(Object.groupBy(items, (s) => s.category || t('skills.other'))) as [string, Skill[]][]
  return (
    <Section id="skills" index={index} eyebrow="nav.skills" title="skills.title">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {groups.map(([group, list], i) => (
          <Reveal key={group} delay={i * 60}>
            <Card className="h-full p-6">
              <h3 className="mb-5 text-sm font-medium text-muted">{group}</h3>
              <ul className="space-y-4">
                {list.map((s) => (
                  <li key={s.id}>
                    <div className="mb-2 flex items-baseline justify-between text-sm">
                      <span className="font-medium">{s.name}</span>
                      {s.level != null && <span className="font-mono text-xs text-muted">{s.level}%</span>}
                    </div>
                    {s.level != null && (
                      <div className="h-1 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuenow={s.level} aria-valuemin={0} aria-valuemax={100} aria-label={s.name}>
                        <div className="h-full rounded-full bg-accent" style={{ width: `${s.level}%` }} />
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </Card>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}

export function Projects({ items, index }: { items: Project[]; index: number }) {
  const { t } = useI18n()
  const open = (p: Project) => track(`/projects/${p.id}/click`)
  return (
    <Section id="projects" index={index} eyebrow="nav.projects" title="projects.title">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {items.map((p, i) => (
          <Reveal key={p.id} delay={(i % 2) * 80}>
            <article className="group h-full overflow-hidden rounded-2xl border border-border bg-surface transition hover:border-border-strong">
              <a href={p.url} target="_blank" rel="noreferrer" onClick={() => open(p)} className="block overflow-hidden border-b border-border bg-surface-2">
                <img src={p.image_url} alt={p.title} loading="lazy" className="aspect-[16/10] w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
              </a>
              <div className="p-6 md:p-8">
                <div className="mb-3 flex items-start justify-between gap-4">
                  <h3 className="text-xl font-semibold tracking-tight">{p.title}</h3>
                  <a href={p.url} target="_blank" rel="noreferrer" onClick={() => open(p)} aria-label={t('projects.live')} className="shrink-0 rounded-full border border-border p-2 text-muted transition group-hover:border-accent group-hover:text-accent">
                    <ArrowUpRight className="size-4 rtl:-scale-x-100" />
                  </a>
                </div>
                <Rich html={p.description} className="mb-6 text-sm leading-relaxed text-muted" />
                <div className="flex flex-wrap gap-4 text-sm font-medium">
                  <a href={p.url} target="_blank" rel="noreferrer" onClick={() => open(p)} className="text-fg underline decoration-border underline-offset-4 hover:decoration-fg">
                    {t('projects.live')}
                  </a>
                  {p.repo_url && (
                    <a href={p.repo_url} target="_blank" rel="noreferrer" className="text-muted underline decoration-border underline-offset-4 hover:text-fg">
                      {t('projects.code')}
                    </a>
                  )}
                </div>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}

function Timeline<T extends Experience | Education>({ items, icon: Icon, label, title, place }: { items: T[]; icon: typeof Briefcase; label: string; title: (i: T) => string; place: (i: T) => string }) {
  const { formatMonth } = useI18n()
  return (
    <div>
      <h3 className="mb-8 flex items-center gap-2 text-sm font-medium text-muted">
        <Icon className="size-4" /> {label}
      </h3>
      <ol className="space-y-10 border-s border-border">
        {items.map((i) => (
          <li key={i.id} className="relative ps-8">
            <span className="absolute -start-[5px] top-1.5 size-2.5 rounded-full border-2 border-bg bg-accent ring-1 ring-accent/40" />
            <p className="mb-1 font-mono text-xs text-muted rtl:font-sans">
              {formatMonth(i.start_date)} — {formatMonth(i.end_date)}
            </p>
            <h4 className="text-lg font-semibold tracking-tight">{title(i)}</h4>
            <p className="mb-2 text-sm text-accent">{place(i)}</p>
            <Rich html={i.description} className="text-sm leading-relaxed text-muted" />
          </li>
        ))}
      </ol>
    </div>
  )
}

export function Resume({ experiences, educations, index }: { experiences: Experience[]; educations: Education[]; index: number }) {
  const { t } = useI18n()
  return (
    <Section id="resume" index={index} eyebrow="nav.resume" title="resume.title">
      <div className="grid grid-cols-1 gap-16 md:grid-cols-2">
        {experiences.length > 0 && (
          <Reveal>
            <Timeline items={experiences} icon={Briefcase} label={t('resume.experience')} title={(i) => i.position} place={(i) => i.company} />
          </Reveal>
        )}
        {educations.length > 0 && (
          <Reveal delay={100}>
            <Timeline items={educations} icon={GraduationCap} label={t('resume.education')} title={(i) => i.degree} place={(i) => i.institution} />
          </Reveal>
        )}
      </div>
    </Section>
  )
}

export function Testimonials({ items, index }: { items: Testimonial[]; index: number }) {
  return (
    <Section id="testimonials" index={index} eyebrow="nav.testimonials" title="testimonials.title">
      <div className="columns-1 gap-6 md:columns-2 lg:columns-3">
        {items.map((x, i) => (
          <Reveal key={x.id} delay={i * 60} className="mb-6 break-inside-avoid">
            <Card className="p-6">
              <Quote className="mb-4 size-5 text-accent rtl:-scale-x-100" />
              <Rich html={x.content} className="mb-6 leading-relaxed" />
              <figcaption className="flex items-center gap-3">
                {x.avatar_url ? (
                  <img src={x.avatar_url} alt="" className="size-10 rounded-full object-cover" />
                ) : (
                  <span className="flex size-10 items-center justify-center rounded-full bg-surface-2 text-sm font-semibold">{x.client_name[0]}</span>
                )}
                <div>
                  <p className="text-sm font-semibold">{x.client_name}</p>
                  {x.client_position && <p className="text-xs text-muted">{x.client_position}</p>}
                </div>
              </figcaption>
            </Card>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}

export function Contact({ data, index }: { data: Portfolio; index: number }) {
  const { t } = useI18n()
  const toast = useToast()
  const empty = { name: '', email: '', subject: '', body: '' }
  const [form, setForm] = useState(empty)
  const [errors, setErrors] = useState<Record<string, string[]>>({})
  const [sending, setSending] = useState(false)
  const set = (k: keyof typeof empty) => (e: { target: { value: string } }) => setForm({ ...form, [k]: e.target.value })

  async function submit(e: FormEvent) {
    e.preventDefault()
    setSending(true)
    setErrors({})
    try {
      await api('/contact', { method: 'POST', body: form })
      toast.success(t('contact.sent'))
      setForm(empty)
    } catch (err) {
      if (err instanceof ApiError && err.status === 422) setErrors(err.errors)
      else toast.error(t('toast.error'))
    } finally {
      setSending(false)
    }
  }

  const err = (k: string) => errors[k] && <p className="mt-1.5 text-xs text-danger">{errors[k][0]}</p>
  const p = data.profile

  return (
    <Section id="contact" index={index} eyebrow="nav.contact" title="contact.title">
      <div className="grid grid-cols-1 gap-12 md:grid-cols-[1fr_1.4fr]">
        <Reveal>
          <p className="mb-8 text-lg leading-relaxed text-muted">{t('contact.subtitle')}</p>
          <div className="space-y-3 text-sm">
            {p.email && (
              <a href={`mailto:${p.email}`} className="flex items-center gap-3 text-muted hover:text-fg">
                <Mail className="size-4" /> <span dir="ltr">{p.email}</span>
              </a>
            )}
            {p.phone && (
              <a href={`tel:${p.phone}`} className="flex items-center gap-3 text-muted hover:text-fg">
                <Phone className="size-4" /> <span dir="ltr">{p.phone}</span>
              </a>
            )}
            {p.address && (
              <p className="flex items-center gap-3 text-muted">
                <MapPin className="size-4" /> {p.address}
              </p>
            )}
          </div>
          <SocialLinks links={data.social_links} className="mt-8" />
        </Reveal>
        <Reveal delay={100}>
          <Card className="p-6 md:p-8">
            <form onSubmit={submit} className="space-y-4" noValidate>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-sm font-medium">{t('contact.name')}</span>
                  <Input value={form.name} onChange={set('name')} invalid={!!errors.name} required autoComplete="name" />
                  {err('name')}
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-sm font-medium">{t('contact.email')}</span>
                  <Input type="email" dir="ltr" value={form.email} onChange={set('email')} invalid={!!errors.email} required autoComplete="email" />
                  {err('email')}
                </label>
              </div>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium">{t('contact.subject')}</span>
                <Input value={form.subject} onChange={set('subject')} invalid={!!errors.subject} />
                {err('subject')}
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium">{t('contact.message')}</span>
                <Textarea rows={5} dir="auto" value={form.body} onChange={set('body')} invalid={!!errors.body} required />
                {err('body')}
              </label>
              <Button type="submit" size="lg" loading={sending} className="w-full sm:w-auto">
                {!sending && <Send className="size-4 rtl:-scale-x-100" />}
                {sending ? t('contact.sending') : t('contact.send')}
              </Button>
            </form>
          </Card>
        </Reveal>
      </div>
    </Section>
  )
}

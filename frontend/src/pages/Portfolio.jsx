import { useEffect, useState } from 'react'
import { api } from '../api'

// HTML fields are sanitized by the API (HTMLPurifier) before they are stored.
const Rich = ({ html, className = '' }) =>
  html ? <div dir="auto" className={`rich ${className}`} dangerouslySetInnerHTML={{ __html: html }} /> : null

const month = (d) => (d ? new Date(d).toLocaleDateString('en', { month: 'short', year: 'numeric' }) : 'Present')

function Section({ id, title, children }) {
  return (
    <section id={id} className="mx-auto max-w-6xl scroll-mt-20 px-6 py-20">
      <h2 className="mb-10 text-3xl font-bold">
        {title}
        <span className="text-indigo-400">.</span>
      </h2>
      {children}
    </section>
  )
}

function Timeline({ items, title, place }) {
  return (
    <ol className="space-y-8 border-s border-slate-700">
      {items.map((i) => (
        <li key={i.id} className="ms-6">
          <span className="absolute -ms-[31px] mt-1.5 h-3 w-3 rounded-full bg-indigo-400" />
          <p className="text-sm text-slate-400">
            {month(i.start_date)} — {month(i.end_date)}
          </p>
          <h3 className="text-lg font-semibold">{title(i)}</h3>
          <p className="text-indigo-300">{place(i)}</p>
          <Rich html={i.description} className="mt-2 text-slate-300" />
        </li>
      ))}
    </ol>
  )
}

function ContactForm() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', body: '' })
  const [state, setState] = useState({})
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  async function submit(e) {
    e.preventDefault()
    setState({ sending: true })
    try {
      const res = await api('/contact', { method: 'POST', body: form })
      setState({ sent: res.message })
      setForm({ name: '', email: '', subject: '', body: '' })
    } catch (err) {
      setState({ errors: err.errors, message: err.message })
    }
  }

  const input = 'w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 outline-none focus:border-indigo-400'
  const err = (k) => state.errors?.[k] && <p className="mt-1 text-sm text-red-400">{state.errors[k][0]}</p>

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <input aria-label="Name" placeholder="Your name" className={input} value={form.name} onChange={set('name')} required />
          {err('name')}
        </div>
        <div>
          <input aria-label="Email" type="email" placeholder="Your email" className={input} value={form.email} onChange={set('email')} required />
          {err('email')}
        </div>
      </div>
      <input aria-label="Subject" placeholder="Subject" className={input} value={form.subject} onChange={set('subject')} />
      <div>
        <textarea aria-label="Message" placeholder="Your message" rows={5} className={input} value={form.body} onChange={set('body')} required />
        {err('body')}
      </div>
      <button disabled={state.sending} className="rounded-lg bg-indigo-500 px-6 py-3 font-semibold hover:bg-indigo-400 disabled:opacity-50">
        {state.sending ? 'Sending…' : 'Send message'}
      </button>
      {state.sent && <p className="text-emerald-400">{state.sent}</p>}
      {state.message && !state.errors?.name && !state.errors?.email && !state.errors?.body && <p className="text-red-400">{state.message}</p>}
    </form>
  )
}

export default function Portfolio() {
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    api('/portfolio').then(setData).catch((e) => setError(e.message))
  }, [])

  if (error) return <p className="p-10 text-center text-red-400">Could not load the portfolio: {error}</p>
  if (!data) return <p className="p-10 text-center text-slate-400">Loading…</p>

  const { profile: p, social_links, services, skills, projects, experiences, educations, testimonials } = data
  const facts = [
    ['Experience', p.years_of_experience != null && `${p.years_of_experience}+ years`],
    ['Email', p.email],
    ['Phone', p.phone],
    ['Location', p.address],
  ].filter(([, v]) => v)
  const skillGroups = Object.entries(Object.groupBy(skills, (s) => s.category || 'Skills'))
  const nav = [
    ['about', 'About', p.about],
    ['services', 'Services', services.length],
    ['skills', 'Skills', skills.length],
    ['projects', 'Projects', projects.length],
    ['resume', 'Resume', experiences.length + educations.length],
    ['contact', 'Contact', true],
  ].filter(([, , show]) => show)

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-10 border-b border-slate-800 bg-slate-950/80 backdrop-blur">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <a href="#top" className="text-lg font-bold">
            {p.full_name}
            <span className="text-indigo-400">.</span>
          </a>
          <ul className="hidden gap-6 text-sm text-slate-300 md:flex">
            {nav.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`} className="hover:text-indigo-400">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <section id="top" className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-24 md:grid-cols-[1fr_auto]">
        <div>
          {p.job_title && <p className="mb-3 font-medium text-indigo-400">{p.job_title}</p>}
          <h1 className="mb-6 text-5xl font-extrabold leading-tight">{p.full_name}</h1>
          <Rich html={p.headline} className="mb-8 text-xl text-slate-300" />
          <div className="flex flex-wrap gap-3">
            <a href="#contact" className="rounded-lg bg-indigo-500 px-6 py-3 font-semibold hover:bg-indigo-400">
              Contact me
            </a>
            {p.cv_url && (
              <a href={p.cv_url} target="_blank" rel="noreferrer" className="rounded-lg border border-slate-600 px-6 py-3 font-semibold hover:border-indigo-400">
                Download CV
              </a>
            )}
          </div>
          {social_links.length > 0 && (
            <ul className="mt-8 flex flex-wrap gap-4 text-sm">
              {social_links.map((s) => (
                <li key={s.id}>
                  <a href={s.url} target="_blank" rel="noreferrer" className="text-slate-400 hover:text-indigo-400">
                    {s.platform} ↗
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
        {p.avatar_url && (
          <img src={p.avatar_url} alt={p.full_name} className="h-64 w-64 rounded-full border-4 border-indigo-500/40 object-cover md:h-80 md:w-80" />
        )}
      </section>

      {p.about && (
        <Section id="about" title="About me">
          <div className="grid gap-10 md:grid-cols-[2fr_1fr]">
            <Rich html={p.about} className="text-lg leading-relaxed text-slate-300" />
            {facts.length > 0 && (
              <dl className="space-y-4 rounded-xl border border-slate-800 bg-slate-900 p-6 text-sm">
                {facts.map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-slate-400">{k}</dt>
                    <dd className="font-medium">{v}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </Section>
      )}

      {services.length > 0 && (
        <Section id="services" title="Services">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s) => (
              <article key={s.id} className="rounded-xl border border-slate-800 bg-slate-900 p-6">
                {s.icon_url && <img src={s.icon_url} alt="" className="mb-4 h-12 w-12 object-contain" />}
                <h3 className="mb-2 text-xl font-semibold">{s.title}</h3>
                <Rich html={s.description} className="text-slate-300" />
              </article>
            ))}
          </div>
        </Section>
      )}

      {skills.length > 0 && (
        <Section id="skills" title="Skills">
          <div className="grid gap-10 md:grid-cols-2">
            {skillGroups.map(([group, list]) => (
              <div key={group}>
                <h3 className="mb-4 font-semibold text-indigo-300">{group}</h3>
                <ul className="space-y-4">
                  {list.map((s) => (
                    <li key={s.id}>
                      <div className="mb-1 flex justify-between text-sm">
                        <span>{s.name}</span>
                        {s.level != null && <span className="text-slate-400">{s.level}%</span>}
                      </div>
                      {s.level != null && (
                        <div className="h-2 rounded-full bg-slate-800" role="progressbar" aria-valuenow={s.level} aria-valuemin={0} aria-valuemax={100} aria-label={s.name}>
                          <div className="h-2 rounded-full bg-indigo-500" style={{ width: `${s.level}%` }} />
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Section>
      )}

      {projects.length > 0 && (
        <Section id="projects" title="Projects">
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((pr) => (
              <article key={pr.id} className="group overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
                <a href={pr.url} target="_blank" rel="noreferrer">
                  <img src={pr.image_url} alt={pr.title} className="aspect-video w-full object-cover transition group-hover:scale-105" />
                </a>
                <div className="p-6">
                  <h3 className="mb-2 text-xl font-semibold">{pr.title}</h3>
                  <Rich html={pr.description} className="mb-4 text-slate-300" />
                  <div className="flex gap-4 text-sm font-medium">
                    <a href={pr.url} target="_blank" rel="noreferrer" className="text-indigo-400 hover:underline">
                      Live ↗
                    </a>
                    {pr.repo_url && (
                      <a href={pr.repo_url} target="_blank" rel="noreferrer" className="text-slate-400 hover:underline">
                        Code ↗
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </Section>
      )}

      {experiences.length + educations.length > 0 && (
        <Section id="resume" title="Resume">
          <div className="grid gap-12 md:grid-cols-2">
            {experiences.length > 0 && (
              <div>
                <h3 className="mb-6 text-xl font-semibold">Experience</h3>
                <Timeline items={experiences} title={(i) => i.position} place={(i) => i.company} />
              </div>
            )}
            {educations.length > 0 && (
              <div>
                <h3 className="mb-6 text-xl font-semibold">Education</h3>
                <Timeline items={educations} title={(i) => i.degree} place={(i) => i.institution} />
              </div>
            )}
          </div>
        </Section>
      )}

      {testimonials.length > 0 && (
        <Section id="testimonials" title="Testimonials">
          <div className="grid gap-6 md:grid-cols-2">
            {testimonials.map((t) => (
              <figure key={t.id} className="rounded-xl border border-slate-800 bg-slate-900 p-6">
                <Rich html={t.content} className="mb-4 italic text-slate-300" />
                <figcaption className="flex items-center gap-3">
                  {t.avatar_url && <img src={t.avatar_url} alt="" className="h-10 w-10 rounded-full object-cover" />}
                  <div>
                    <p className="font-semibold">{t.client_name}</p>
                    {t.client_position && <p className="text-sm text-slate-400">{t.client_position}</p>}
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </Section>
      )}

      <Section id="contact" title="Get in touch">
        <div className="max-w-2xl">
          <ContactForm />
        </div>
      </Section>

      <footer className="border-t border-slate-800 py-8 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} {p.full_name}
      </footer>
    </div>
  )
}

import { ArrowRight } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { LangToggle, ThemeToggle } from '../components/Toggles'
import { Button, Input } from '../components/ui'
import { api, ApiError, token } from '../lib/api'
import { useI18n } from '../lib/i18n'

export default function Login() {
  const { t } = useI18n()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  if (token.get()) return <Navigate to="/admin" replace />

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const res = await api<{ token: string }>('/login', { method: 'POST', body: form })
      token.set(res.token)
      navigate('/admin')
    } catch (err) {
      setError(err instanceof ApiError ? (err.errors.email?.[0] ?? err.message) : t('toast.error'))
      setBusy(false)
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden p-6">
      <div className="bg-grid absolute inset-0 -z-10" aria-hidden="true" />
      <div className="absolute end-4 top-4 flex gap-1">
        <LangToggle />
        <ThemeToggle />
      </div>
      <div className="w-full max-w-sm">
        <span className="mb-8 flex size-10 items-center justify-center rounded-xl bg-fg text-sm font-bold text-bg">P</span>
        <h1 className="text-2xl font-semibold tracking-tight">{t('login.title')}</h1>
        <p className="mb-8 mt-1 text-sm text-muted">{t('login.subtitle')}</p>
        <form onSubmit={submit} className="space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">{t('login.email')}</span>
            <Input type="email" dir="ltr" required autoComplete="username" autoFocus value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} invalid={!!error} />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">{t('login.password')}</span>
            <Input type="password" dir="ltr" required autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} invalid={!!error} />
          </label>
          {error && (
            <p role="alert" className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">
              {error}
            </p>
          )}
          <Button type="submit" size="lg" loading={busy} className="w-full">
            {busy ? t('login.submitting') : t('login.submit')}
            {!busy && <ArrowRight className="size-4 rtl:-scale-x-100" />}
          </Button>
        </form>
      </div>
    </main>
  )
}

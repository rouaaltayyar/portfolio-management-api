import { useEffect, type FormEvent } from 'react'
import { Button, Card } from '../components/ui'
import { api } from '../lib/api'
import { useI18n } from '../lib/i18n'
import type { User } from '../lib/types'
import { Field, useForm, type FieldDef } from './fields'
import { PageHeader } from './Layout'

const fields: FieldDef[] = [
  { name: 'name' },
  { name: 'email', type: 'email' },
  { name: 'password', type: 'password', hint: 'hint.password' },
  { name: 'password_confirmation', type: 'password' },
  { name: 'current_password', type: 'password', required: true, hint: 'hint.current_password', wide: true },
]

export default function Account() {
  const { t } = useI18n()
  const form = useForm<Record<string, unknown>>({})

  useEffect(() => {
    api<User>('/admin/me').then((u) => form.setValues({ name: u.name, email: u.email }))
  }, [])

  async function save(e: FormEvent) {
    e.preventDefault()
    const { password, password_confirmation, ...rest } = form.values
    const body = password ? { ...rest, password, password_confirmation } : rest
    if (await form.submit(() => api('/admin/account', { method: 'PUT', body }))) {
      form.setValues((v) => ({ ...v, password: '', password_confirmation: '', current_password: '' }))
    }
  }

  return (
    <form onSubmit={save}>
      <PageHeader title={t('account.title')} subtitle={t('account.subtitle')} />
      <Card className="overflow-hidden">
        <div className="grid gap-5 bg-bg p-6 sm:grid-cols-2">
          {fields.map((f) => (
            <Field key={f.name} field={f} value={form.values[f.name]} onChange={form.set(f.name)} error={form.errors[f.name]} />
          ))}
        </div>
        <footer className="flex justify-end border-t border-border px-6 py-4">
          <Button type="submit" loading={form.saving}>
            {form.saving ? t('common.saving') : t('common.save')}
          </Button>
        </footer>
      </Card>
    </form>
  )
}

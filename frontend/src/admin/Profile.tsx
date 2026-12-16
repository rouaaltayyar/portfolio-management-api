import { useEffect, useState, type FormEvent } from 'react'
import { Button, Card, Skeleton } from '../components/ui'
import { api, toFormData } from '../lib/api'
import { useI18n, type Key } from '../lib/i18n'
import type { Profile as P } from '../lib/types'
import { Field, useForm, type FieldDef } from './fields'
import { PageHeader } from './Layout'

const groups: { title: Key; fields: FieldDef[] }[] = [
  { title: 'profile.identity', fields: [{ name: 'full_name' }, { name: 'job_title' }] },
  { title: 'profile.intro', fields: [{ name: 'headline', type: 'rich' }, { name: 'about', type: 'rich' }] },
  { title: 'profile.files', fields: [{ name: 'avatar', type: 'image' }, { name: 'cv', type: 'file', accept: 'application/pdf' }] },
  {
    title: 'profile.contact',
    fields: [{ name: 'email', type: 'email' }, { name: 'phone' }, { name: 'address' }, { name: 'years_of_experience', type: 'number' }],
  },
]
const allFields = groups.flatMap((g) => g.fields)

export default function Profile() {
  const { t } = useI18n()
  const [profile, setProfile] = useState<P | null>(null)
  const form = useForm<Record<string, unknown>>({})

  useEffect(() => {
    api<P>('/admin/profile').then((p) => {
      setProfile(p)
      form.setValues(p)
    })
  }, [])

  async function save(e: FormEvent) {
    e.preventDefault()
    const p = await form.submit(() => api<P>('/admin/profile', { method: 'POST', body: toFormData(form.values, allFields) }))
    if (p) {
      setProfile(p)
      form.setValues(p)
    }
  }

  return (
    <form onSubmit={save}>
      <PageHeader title={t('profile.title')} subtitle={t('profile.subtitle')} />
      {!profile ? (
        <div className="space-y-4">
          <Skeleton className="h-40 rounded-2xl" />
          <Skeleton className="h-80 rounded-2xl" />
        </div>
      ) : (
        <div className="space-y-6">
          {groups.map((g) => (
            <Card key={g.title} className="overflow-hidden">
              <h2 className="border-b border-border px-6 py-4 text-sm font-medium">{t(g.title)}</h2>
              <div className="grid gap-5 bg-bg p-6 sm:grid-cols-2">
                {g.fields.map((f) => (
                  <Field
                    key={f.name}
                    field={f}
                    value={form.values[f.name]}
                    onChange={form.set(f.name)}
                    error={form.errors[f.name]}
                    currentUrl={profile[`${f.name}_url` as keyof P] as string | null}
                  />
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}
      <div className="sticky bottom-0 -mx-4 mt-6 flex justify-end border-t border-border bg-bg/80 px-4 py-4 backdrop-blur md:-mx-8 md:px-8">
        <Button type="submit" loading={form.saving} disabled={!profile}>
          {form.saving ? t('common.saving') : t('common.save')}
        </Button>
      </div>
    </form>
  )
}

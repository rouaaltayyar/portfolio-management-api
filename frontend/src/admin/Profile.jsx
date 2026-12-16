import { useEffect, useState } from 'react'
import { api, toFormData } from '../api'
import { Field, SaveBar, useForm } from './Field'

const fields = [
  { name: 'full_name', label: 'Full name' },
  { name: 'job_title', label: 'Job title' },
  { name: 'headline', label: 'Hero headline', type: 'rich' },
  { name: 'about', label: 'About me', type: 'rich' },
  { name: 'avatar', label: 'Profile photo', type: 'image' },
  { name: 'cv', label: 'CV (PDF)', type: 'file', accept: 'application/pdf' },
  { name: 'email', label: 'Public email', type: 'email' },
  { name: 'phone', label: 'Phone' },
  { name: 'address', label: 'Location' },
  { name: 'years_of_experience', label: 'Years of experience', type: 'number' },
]

export default function Profile() {
  const [profile, setProfile] = useState(null)
  const form = useForm({})

  useEffect(() => {
    api('/admin/profile').then((p) => {
      setProfile(p)
      form.setValues(p)
    })
  }, [])

  async function save(e) {
    e.preventDefault()
    const p = await form.submit(() => api('/admin/profile', { method: 'POST', body: toFormData(form.values, fields) }))
    if (p) {
      setProfile(p)
      form.setValues(p)
    }
  }

  if (!profile) return <p>Loading…</p>

  return (
    <form onSubmit={save} className="space-y-6">
      <h1 className="text-2xl font-bold">Profile & About</h1>
      <div className="space-y-5 rounded-xl bg-white p-6 shadow-sm">
        {fields.map((f) => (
          <Field key={f.name} field={f} value={form.values[f.name]} onChange={form.set(f.name)} error={form.errors[f.name]} currentUrl={profile[`${f.name}_url`]} />
        ))}
      </div>
      <SaveBar status={form.status} />
    </form>
  )
}

import { useEffect } from 'react'
import { api } from '../api'
import { Field, SaveBar, useForm } from './Field'

const fields = [
  { name: 'name', label: 'Name' },
  { name: 'email', label: 'Login email', type: 'email' },
  { name: 'password', label: 'New password (leave empty to keep)', type: 'password' },
  { name: 'password_confirmation', label: 'Confirm new password', type: 'password' },
  { name: 'current_password', label: 'Current password', type: 'password', required: true },
]

export default function Account() {
  const form = useForm({})

  useEffect(() => {
    api('/admin/me').then((u) => form.setValues({ name: u.name, email: u.email }))
  }, [])

  async function save(e) {
    e.preventDefault()
    const { password, password_confirmation, ...rest } = form.values
    const body = password ? { ...rest, password, password_confirmation } : rest
    if (await form.submit(() => api('/admin/account', { method: 'PUT', body }))) {
      form.setValues((v) => ({ ...v, password: '', password_confirmation: '', current_password: '' }))
    }
  }

  return (
    <form onSubmit={save} className="space-y-6">
      <h1 className="text-2xl font-bold">Account</h1>
      <div className="space-y-5 rounded-xl bg-white p-6 shadow-sm">
        {fields.map((f) => (
          <Field key={f.name} field={f} value={form.values[f.name]} onChange={form.set(f.name)} error={form.errors[f.name]} />
        ))}
      </div>
      <SaveBar status={form.status} />
    </form>
  )
}

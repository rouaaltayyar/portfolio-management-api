import { Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { api, token } from '../api'
import { sections } from './sections'

const links = [
  ['profile', 'Profile & About'],
  ...Object.entries(sections).map(([slug, s]) => [slug, s.label]),
  ['messages', 'Messages'],
  ['account', 'Account'],
]

export default function Layout() {
  const navigate = useNavigate()
  if (!token.get()) return <Navigate to="/admin/login" replace />

  async function logout() {
    await api('/admin/logout', { method: 'POST' }).catch(() => {})
    token.set(null)
    navigate('/admin/login')
  }

  return (
    <div className="flex min-h-screen bg-slate-100 text-slate-900">
      <aside className="flex w-60 shrink-0 flex-col bg-slate-900 p-4 text-slate-300">
        <p className="mb-6 px-3 text-lg font-bold text-white">Dashboard</p>
        <nav className="flex-1 space-y-1">
          {links.map(([to, label]) => (
            <NavLink key={to} to={to} className={({ isActive }) => `block rounded-lg px-3 py-2 ${isActive ? 'bg-indigo-600 text-white' : 'hover:bg-slate-800'}`}>
              {label}
            </NavLink>
          ))}
        </nav>
        <a href="/" target="_blank" className="rounded-lg px-3 py-2 hover:bg-slate-800">
          View site ↗
        </a>
        <button onClick={logout} className="rounded-lg px-3 py-2 text-start hover:bg-slate-800">
          Log out
        </button>
      </aside>
      <main className="flex-1 overflow-auto p-8">
        <div className="mx-auto max-w-4xl">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import './index.css'
import { ConfirmProvider } from './components/Confirm'
import { I18nProvider } from './lib/i18n'
import { ThemeProvider } from './lib/theme'
import { ToastProvider } from './lib/toast'
import Portfolio from './pages/Portfolio'

// Dashboard code (incl. the rich-text editor) loads only when /admin is opened.
const Login = lazy(() => import('./admin/Login'))
const Layout = lazy(() => import('./admin/Layout'))
const Overview = lazy(() => import('./admin/Overview'))
const Profile = lazy(() => import('./admin/Profile'))
const Messages = lazy(() => import('./admin/Messages'))
const Account = lazy(() => import('./admin/Account'))
const CrudPage = lazy(() => import('./admin/CrudPage'))

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <I18nProvider>
        <ToastProvider>
          <ConfirmProvider>
            <BrowserRouter>
              <Suspense fallback={null}>
                <Routes>
                  <Route path="/" element={<Portfolio />} />
                  <Route path="/admin/login" element={<Login />} />
                  <Route path="/admin" element={<Layout />}>
                    <Route index element={<Overview />} />
                    <Route path="profile" element={<Profile />} />
                    <Route path="messages" element={<Messages />} />
                    <Route path="account" element={<Account />} />
                    <Route path=":section" element={<CrudPage />} />
                  </Route>
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Suspense>
            </BrowserRouter>
          </ConfirmProvider>
        </ToastProvider>
      </I18nProvider>
    </ThemeProvider>
  </StrictMode>,
)

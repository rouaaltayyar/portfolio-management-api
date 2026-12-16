import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { ar } from './locales/ar'
import { en, type Key } from './locales/en'

export type Lang = 'en' | 'ar'
export type { Key }
const dictionaries = { en, ar }

type I18n = {
  lang: Lang
  t: (key: Key, vars?: Record<string, string | number>) => string
  toggleLang: () => void
  /** Month + year in the current language (Latin digits in Arabic too). */
  formatMonth: (date: string | null) => string
  formatDate: (date: string) => string
}
const I18nContext = createContext<I18n | null>(null)

export function I18nProvider({ children }: { children: ReactNode }) {
  // index.html already applied the saved/browser language before paint.
  const [lang, setLang] = useState<Lang>(() => (document.documentElement.lang === 'ar' ? 'ar' : 'en'))

  useEffect(() => {
    const html = document.documentElement
    html.lang = lang
    html.dir = lang === 'ar' ? 'rtl' : 'ltr'
    localStorage.setItem('lang', lang)
  }, [lang])

  const t = useCallback<I18n['t']>(
    (key, vars) => Object.entries(vars ?? {}).reduce((s, [k, v]) => s.replace(`{${k}}`, String(v)), dictionaries[lang][key]),
    [lang],
  )

  const value = useMemo<I18n>(() => {
    const locale = lang === 'ar' ? 'ar-u-nu-latn' : 'en'
    return {
      lang,
      t,
      toggleLang: () => setLang((l) => (l === 'ar' ? 'en' : 'ar')),
      formatMonth: (d) => (d ? new Date(d).toLocaleDateString(locale, { month: 'short', year: 'numeric' }) : dictionaries[lang]['common.present']),
      formatDate: (d) => new Date(d).toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' }),
    }
  }, [lang, t])

  return <I18nContext value={value}>{children}</I18nContext>
}

export const useI18n = () => useContext(I18nContext)!

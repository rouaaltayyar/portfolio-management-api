import { Moon, Sun } from 'lucide-react'
import { useI18n } from '../lib/i18n'
import { useTheme } from '../lib/theme'
import { IconButton } from './ui'

export function ThemeToggle() {
  const { theme, toggle } = useTheme()
  const { t } = useI18n()
  return (
    <IconButton label={t('common.toggleTheme')} onClick={toggle}>
      {theme === 'dark' ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </IconButton>
  )
}

export function LangToggle() {
  const { t, toggleLang } = useI18n()
  return (
    <button onClick={toggleLang} aria-label={t('common.switchLanguage')} className="h-9 rounded-lg px-2.5 text-sm font-medium text-muted transition-colors hover:bg-surface-2 hover:text-fg">
      {t('common.otherLanguage')}
    </button>
  )
}

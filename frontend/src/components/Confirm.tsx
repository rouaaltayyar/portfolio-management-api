import { AlertTriangle } from 'lucide-react'
import { createContext, useContext, useRef, useState, type ReactNode } from 'react'
import { useI18n } from '../lib/i18n'
import { Button, Modal } from './ui'

type Ask = (title: string, body: string) => Promise<boolean>
const ConfirmContext = createContext<Ask | null>(null)

/** `await confirm(title, body)` with a styled modal instead of the browser's confirm(). */
export function ConfirmProvider({ children }: { children: ReactNode }) {
  const { t } = useI18n()
  const [state, setState] = useState<{ title: string; body: string } | null>(null)
  const resolver = useRef<(v: boolean) => void>(undefined)

  const ask: Ask = (title, body) => {
    setState({ title, body })
    return new Promise((resolve) => (resolver.current = resolve))
  }
  const answer = (v: boolean) => {
    resolver.current?.(v)
    setState(null)
  }

  return (
    <ConfirmContext value={ask}>
      {children}
      <Modal open={!!state} onClose={() => answer(false)} title={state?.title ?? ''} size="sm">
        <div className="flex gap-4 p-6">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-danger/10 text-danger">
            <AlertTriangle className="size-5" />
          </div>
          <p className="text-sm leading-relaxed text-muted">{state?.body}</p>
        </div>
        <footer className="flex justify-end gap-2 border-t border-border bg-surface px-6 py-4">
          <Button variant="secondary" onClick={() => answer(false)}>
            {t('common.cancel')}
          </Button>
          <Button variant="danger" onClick={() => answer(true)} autoFocus>
            {t('common.delete')}
          </Button>
        </footer>
      </Modal>
    </ConfirmContext>
  )
}

export const useConfirm = () => useContext(ConfirmContext)!

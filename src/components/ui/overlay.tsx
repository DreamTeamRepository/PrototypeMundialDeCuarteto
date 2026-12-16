import { AnimatePresence, motion } from 'motion/react'
import { CheckCircle2, Info, X } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { useToasts } from '@/state/toasts'
import { cn } from '@/lib/utils'

export function Toaster() {
  const toasts = useToasts()
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-20 z-[60] flex flex-col items-center gap-2 px-4" role="status" aria-live="polite">
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ type: 'spring', duration: 0.35, bounce: 0.2 }}
            className="pointer-events-auto flex max-w-md items-start gap-2.5 rounded-2xl bg-tinta px-4 py-3 text-sm text-crema shadow-2xl"
          >
            {t.tono === 'info' ? <Info className="mt-0.5 size-4 shrink-0 text-amarillo" aria-hidden /> : <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-turquesa" aria-hidden />}
            <span>{t.texto}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

/** Panel lateral (en celular, de abajo). Cierra con Escape y devuelve el foco. */
export function Drawer({ open, onClose, title, children, footer }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const prev = document.activeElement as HTMLElement | null
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    requestAnimationFrame(() => ref.current?.focus())
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      prev?.focus()
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[55]">
          <motion.div className="absolute inset-0 bg-tinta/55" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            tabIndex={-1}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', duration: 0.4, bounce: 0 }}
            className="absolute inset-y-0 right-0 flex w-full max-w-xl flex-col bg-bg shadow-2xl outline-none"
          >
            <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
              <h2 className="titulo text-xl">{title}</h2>
              <button onClick={onClose} className="grid size-10 place-items-center rounded-full hover:bg-crema-2" aria-label="Cerrar">
                <X className="size-5" aria-hidden />
              </button>
            </div>
            <div tabIndex={0} className="min-h-0 flex-1 overflow-y-auto px-5 py-5 focus-visible:outline-offset-[-3px]">{children}</div>
            {footer && <div className="border-t border-line bg-surface px-5 py-4">{footer}</div>}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

export function Badge({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold', className)}>{children}</span>
}

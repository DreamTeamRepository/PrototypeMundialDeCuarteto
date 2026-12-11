import { AlertCircle } from 'lucide-react'
import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

const base =
  'h-12 w-full rounded-xl border-2 bg-surface px-3.5 text-base text-fg transition-colors placeholder:text-muted/70 focus:border-tinta focus:outline-none focus-visible:outline-none'

type CampoProps = { id: string; label: string; error?: string; ayuda?: string; className?: string }

function Envoltura({ id, label, error, ayuda, className, children }: CampoProps & { children: ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-bold">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-danger">
          <AlertCircle className="size-4 shrink-0" aria-hidden /> {error}
        </p>
      ) : (
        ayuda && (
          <p id={`${id}-ayuda`} className="mt-1.5 text-sm text-muted">
            {ayuda}
          </p>
        )
      )}
    </div>
  )
}

export function Campo({ id, label, error, ayuda, className, ...input }: CampoProps & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <Envoltura id={id} label={label} error={error} ayuda={ayuda} className={className}>
      <input
        id={id}
        name={id}
        aria-invalid={!!error || undefined}
        aria-describedby={error ? `${id}-error` : ayuda ? `${id}-ayuda` : undefined}
        className={cn(base, error ? 'border-danger' : 'border-line')}
        {...input}
      />
    </Envoltura>
  )
}

export function Seleccion({ id, label, error, ayuda, className, children, ...select }: CampoProps & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <Envoltura id={id} label={label} error={error} ayuda={ayuda} className={className}>
      <select
        id={id}
        name={id}
        aria-invalid={!!error || undefined}
        aria-describedby={error ? `${id}-error` : ayuda ? `${id}-ayuda` : undefined}
        className={cn(base, 'appearance-none bg-[url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2716%27 height=%2716%27 fill=%27none%27 stroke=%27%230e0a18%27 stroke-width=%272.5%27 viewBox=%270 0 24 24%27%3E%3Cpath d=%27m6 9 6 6 6-6%27/%3E%3C/svg%3E")] bg-[position:right_14px_center] bg-no-repeat pr-10', error ? 'border-danger' : 'border-line')}
        {...select}
      >
        {children}
      </select>
    </Envoltura>
  )
}

export function Casilla({ id, checked, onChange, children, error }: { id: string; checked: boolean; onChange: (v: boolean) => void; children: ReactNode; error?: boolean }) {
  return (
    <label htmlFor={id} className={cn('flex cursor-pointer items-start gap-3 rounded-2xl border-2 bg-surface p-4 transition-colors', checked ? 'border-tinta' : error ? 'border-danger' : 'border-line hover:border-muted')}>
      <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-tinta" />
      <span className="text-[15px] leading-snug">{children}</span>
    </label>
  )
}

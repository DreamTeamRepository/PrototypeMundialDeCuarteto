import { cn } from '@/lib/utils'

/**
 * Logo del evento, vectorizado desde el esquema de Canva que mandó la organización (provisional hasta tener el archivo
 * original). Lo genera `build-logo.mjs` en el Workbench.
 */
export function LogoEvento({ className }: { className?: string }) {
  return (
    <img
      src="/brand/logo-mundial.svg"
      alt="Mundial de Baile de Cuarteto · San Francisco"
      width={2585}
      height={1928}
      fetchPriority="high"
      draggable={false}
      className={cn('block h-auto select-none', className)}
    />
  )
}

/** Logo chico del menú, como en el esquema: dos líneas, la segunda con "Cuarteto" en amarillo. */
export function LogoChico({ className }: { className?: string }) {
  return (
    <span className={cn('block text-[15px] leading-[1.02] font-black tracking-[-0.03em] uppercase', className)}>
      Mundial de baile
      <br />
      de <span className="text-amarillo">Cuarteto</span>
    </span>
  )
}

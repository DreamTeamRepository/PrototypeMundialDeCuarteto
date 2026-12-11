import { cn } from '@/lib/utils'

/* Contorno negro grueso alrededor de letras con degradé (el filtro respeta el recorte del texto). */
const contorno = (px: number) =>
  ({ filter: [`${px}px 0`, `-${px}px 0`, `0 ${px}px`, `0 -${px}px`, `${px * 0.7}px ${px * 0.7}px`, `-${px * 0.7}px ${px * 0.7}px`, `${px * 0.7}px -${px * 0.7}px`, `-${px * 0.7}px -${px * 0.7}px`].map((o) => `drop-shadow(${o} 0 #0e0a18)`).join(' ') + ' drop-shadow(0 8px 18px rgb(0 0 0 / 0.45))' })

/**
 * Logo del evento redibujado con tipografía (provisional): el original vino pegado en el esquema, sin archivo aparte.
 */
export function LogoEvento({ className }: { className?: string }) {
  return (
    <div className={cn('font-logo inline-flex flex-col items-center text-center leading-[0.8] select-none', className)} style={contorno(5)} role="img" aria-label="Mundial de Baile de Cuarteto · San Francisco">
      <span aria-hidden className="bg-[linear-gradient(100deg,#2fd06e,#18c6c2_55%,#3b8cf6)] bg-clip-text text-[1em] text-transparent">
        Mundial
      </span>
      <span aria-hidden className="-my-[0.04em] -rotate-2 text-[0.6em] text-crema">
        de baile de
      </span>
      <span aria-hidden className="bg-[linear-gradient(100deg,#ffd23f,#ff872d_35%,#ff2d7a_70%,#d42fd0)] bg-clip-text text-[1.06em] text-transparent">
        Cuarteto
      </span>
      <span aria-hidden className="mt-[0.06em] text-[0.36em] tracking-wide text-crema">
        San Francisco
      </span>
    </div>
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

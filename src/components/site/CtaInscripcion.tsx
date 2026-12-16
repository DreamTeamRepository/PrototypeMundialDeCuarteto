import type { ReactNode } from 'react'
import { ButtonLink } from '@/components/ui/button'
import type { ButtonVariants } from '@/lib/variants'
import { ANUNCIO } from '@/lib/modo'

type Props = ButtonVariants & {
  /** Destino en la demo (por defecto, la inscripción). */
  to?: string
  /** Texto en la demo. */
  children: ReactNode
  /** Texto en la landing de anuncio, donde el botón lleva a las bases. */
  anuncio?: ReactNode
  id?: string
  className?: string
}

/** "Inscríbete aquí": en la demo lleva a la inscripción; en la landing de anuncio, a las bases. */
export function CtaInscripcion({ to = '/inscripcion', children, anuncio = 'Conocé las bases', ...props }: Props) {
  return ANUNCIO ? <ButtonLink to="/reglamento" {...props}>{anuncio}</ButtonLink> : <ButtonLink to={to} {...props}>{children}</ButtonLink>
}

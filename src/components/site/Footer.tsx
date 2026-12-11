import { AtSign, Mail, MessageCircle } from 'lucide-react'
import { EVENTO } from '@/data/evento'
import { FOTOS } from '@/data/fotos'
import { Dato } from '@/components/ui/Pendiente'

function Organizador({ nombre }: { nombre: string }) {
  return (
    <li className="flex min-h-12 items-center rounded-xl border border-dashed border-white/30 px-5 py-2.5 text-sm text-crema/85" title="Logo a recibir">
      {nombre}
    </li>
  )
}

/** Pie de todas las páginas: logos de los organizadores (por ahora, el nombre) y contacto del evento. */
export function Footer() {
  const { mail, whatsapp, instagram } = EVENTO.contacto
  return (
    <footer id="contacto" className="no-print on-dark scroll-mt-0 bg-tinta text-crema">
      <div className="frame py-14">
        <div className="grid gap-10 md:grid-cols-[1fr_auto]">
          <div>
            <p className="kicker text-amarillo">Producción a cargo de</p>
            <ul className="mt-4 flex flex-wrap gap-3">
              {EVENTO.produccion.map((n) => (
                <Organizador key={n} nombre={n} />
              ))}
            </ul>
          </div>
          <div>
            <p className="kicker text-amarillo">Comercialización</p>
            <ul className="mt-4 flex flex-wrap gap-3">
              {EVENTO.comercializacion.map((n) => (
                <Organizador key={n} nombre={n} />
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 grid gap-4 border-t border-white/12 pt-8 sm:grid-cols-3">
          <p className="flex items-center gap-2.5 text-sm text-crema/80">
            <Mail className="size-4 shrink-0 text-amarillo" aria-hidden />
            <span>
              Mail: <Dato valor={mail} falta="mail del campeonato" />
            </span>
          </p>
          <p className="flex items-center gap-2.5 text-sm text-crema/80">
            <MessageCircle className="size-4 shrink-0 text-amarillo" aria-hidden />
            <span>
              WhatsApp: <Dato valor={whatsapp} falta="WhatsApp del campeonato" />
            </span>
          </p>
          <p className="flex items-center gap-2.5 text-sm text-crema/80">
            <AtSign className="size-4 shrink-0 text-amarillo" aria-hidden />
            <span>
              Instagram: <Dato valor={instagram} falta="@ del evento" />
            </span>
          </p>
        </div>

        <div className="mt-8 flex flex-col gap-3 text-xs text-crema/60 sm:flex-row sm:items-end sm:justify-between">
          <p className="max-w-2xl leading-relaxed">
            Fotos de ejemplo hasta tener las del campeonato (licencia Unsplash):{' '}
            {Object.entries(FOTOS).map(([k, f], i, arr) => (
              <span key={k}>
                <a href={f.url} target="_blank" rel="noreferrer" className="underline-offset-2 hover:text-crema hover:underline">
                  {f.autor}
                </a>
                {i < arr.length - 1 ? ', ' : '.'}
              </span>
            ))}{' '}
            Mapa © colaboradores de OpenStreetMap.
          </p>
          <p className="shrink-0">© 2027 {EVENTO.nombre} · San Francisco</p>
        </div>
      </div>
    </footer>
  )
}

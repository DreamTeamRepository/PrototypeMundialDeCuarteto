import confetti from 'canvas-confetti'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowRight, LayoutDashboard, Mail, Repeat2 } from 'lucide-react'
import { useEffect } from 'react'
import { Link } from 'react-router'
import { Badge } from '@/components/ui/overlay'
import { ButtonLink, Button } from '@/components/ui/button'
import { CATEGORIAS, EVENTO } from '@/data/evento'
import type { Inscripcion } from '@/data/types'
import { inscribirEnOtraCategoria } from '@/state/actions'
import { nombreDePareja } from '@/state/selectors'

/** Paso 5 · Listo: pantalla de confirmación y el mail automático (simulado). */
export function PasoListo({ insc, onOtra }: { insc: Inscripcion; onOtra: () => void }) {
  const reduce = useReducedMotion()
  const cat = CATEGORIAS[insc.categoria]
  const otra = CATEGORIAS[insc.categoria === 'pista' ? 'escenario' : 'pista']

  useEffect(() => {
    if (reduce) return
    const colors = ['#ffd23f', '#ff2d7a', '#7a3cf5', '#1dd3bf', '#ff872d']
    void confetti({ particleCount: 110, spread: 80, origin: { y: 0.35 }, colors, disableForReducedMotion: true })
  }, [reduce])

  return (
    <div className="space-y-8">
      <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', duration: 0.5, bounce: 0.3 }} className="rounded-[28px] bg-turquesa p-7 text-tinta sm:p-10">
        <p className="kicker">Inscripción confirmada</p>
        <h2 className="titulo mt-3 text-[clamp(2.2rem,6vw,3.6rem)]">¡Están adentro!</h2>
        <p className="mt-4 text-lg leading-relaxed">
          {nombreDePareja(insc)} quedaron inscriptos en <strong>{cat.nombre}</strong>. Ahora el jurado mira los videos y elige a los finalistas.
        </p>
        <div className="mt-6 inline-flex flex-col rounded-2xl bg-tinta px-5 py-3 text-crema">
          <span className="text-xs font-bold tracking-[0.2em] text-amarillo uppercase">Código de inscripción</span>
          <span className="titulo text-3xl tabular-nums">{insc.codigo}</span>
        </div>
      </motion.div>

      <section aria-labelledby="mail-titulo">
        <div className="flex items-center gap-2">
          <h3 id="mail-titulo" className="flex items-center gap-2 font-bold">
            <Mail className="size-5" aria-hidden /> El mail automático que les llega
          </h3>
          <Badge className="bg-amarillo text-tinta">Simulado</Badge>
        </div>
        <div className="mt-3 overflow-hidden rounded-[24px] bg-surface ring-1 ring-line">
          <div className="space-y-1 border-b border-line px-5 py-4 text-sm">
            <p>
              <span className="text-muted">Para:</span> {insc.integrantes.map((i) => i.email).join(', ')}
            </p>
            <p>
              <span className="text-muted">Asunto:</span> <strong>Inscripción confirmada · {insc.codigo} · {EVENTO.nombre}</strong>
            </p>
          </div>
          <div className="px-5 py-5 text-[15px] leading-relaxed">
            <p>¡Hola, {insc.integrantes[0].nombre} y {insc.integrantes[1].nombre}!</p>
            <p className="mt-3">
              Recibimos su inscripción en <strong>{cat.nombre}</strong> con el código <strong>{insc.codigo}</strong> y el video “{insc.video.nombre}”.
            </p>
            <p className="mt-3">
              El jurado va a mirar todos los videos y les vamos a avisar por este medio si quedan entre los finalistas. La final se baila el {EVENTO.fechaCorta} en el {EVENTO.lugar}, {EVENTO.ciudad}.
            </p>
            <p className="mt-3 text-muted">Guarden este mail: el código les sirve para cualquier consulta.</p>
          </div>
        </div>
      </section>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <Button
          variant="tinta"
          onClick={() => {
            inscribirEnOtraCategoria(insc)
            onOtra()
          }}
        >
          <Repeat2 className="size-4" aria-hidden /> Inscribirnos también en {otra.nombre.replace('Cuarteto de ', '')}
        </Button>
        <ButtonLink to="/" variant="outline">
          Volver al sitio <ArrowRight className="size-4" aria-hidden />
        </ButtonLink>
      </div>
      <p className="text-sm text-muted">
        <LayoutDashboard className="mr-1.5 inline size-4 align-[-3px]" aria-hidden />
        Demo:{' '}
        <Link to={`/organizacion?ver=${insc.id}`} className="font-semibold text-fg underline underline-offset-4">
          ver esta inscripción en el panel de la organización
        </Link>
        .
      </p>
    </div>
  )
}

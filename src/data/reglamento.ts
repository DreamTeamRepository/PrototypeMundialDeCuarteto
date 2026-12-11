import { EVENTO, VIDEO } from './evento'

/**
 * Bases de ejemplo para maquetar la página: el texto oficial está en desarrollo.
 * Lo que va entre corchetes se muestra como dato pendiente.
 */
export type Seccion = { id: string; numero: number; titulo: string; parrafos: string[]; lista?: string[]; accion?: 'categorias' | 'inscripcion' | 'contacto' }

export const REGLAMENTO: Seccion[] = [
  {
    id: 'que-es',
    numero: 1,
    titulo: 'Qué es el campeonato',
    parrafos: [
      `El ${EVENTO.nombre} es una competencia de parejas de cuarteto, el género nacido en Córdoba e inscripto en 2025 como Patrimonio Cultural Inmaterial de la Humanidad por la UNESCO.`,
      `Lo producen la Municipalidad de San Francisco, Bomberos Voluntarios y el Gigante Bomberos. La comercialización está a cargo de ${EVENTO.comercializacion[0]}.`,
      `La final se baila el ${EVENTO.fechaCorta} en el ${EVENTO.lugar}, ${EVENTO.ciudad}.`,
    ],
  },
  {
    id: 'quienes',
    numero: 2,
    titulo: 'Quiénes pueden participar',
    parrafos: [
      'Pueden participar parejas de todo el país. Cada pareja está formada por dos integrantes, que se inscriben juntos.',
      'Rangos de edad: [a definir según las bases]. Los integrantes menores de 18 años necesitan la autorización de un adulto responsable (ver punto 9).',
      'Procedencia: [a definir si se aceptan parejas de otros países].',
    ],
  },
  {
    id: 'categorias',
    numero: 3,
    titulo: 'Categorías',
    parrafos: [
      'Cuarteto de pista: el baile popular, de ronda y sin saltos. Diez parejas a la vez girando contra el reloj, sin elegir la música.',
      'Cuarteto de escenario: coreografía libre y acrobática. Cada pareja se juega todo en una canción, sola frente al público y al jurado.',
      'Una pareja puede anotarse en las dos categorías: cada categoría es una inscripción aparte, con su propio video.',
    ],
    accion: 'categorias',
  },
  {
    id: 'inscripcion',
    numero: 4,
    titulo: 'Cómo inscribirse y plazos',
    parrafos: [
      'La inscripción es online. Costo de inscripción: [a definir]. Se completa en cinco pasos: datos de los dos integrantes, carga del video, aceptación de las bases, confirmación y comprobante por mail.',
      'Apertura de la convocatoria: [fecha a definir]. Cierre de la convocatoria: [fecha a definir]. No se aceptan inscripciones fuera de plazo.',
    ],
    accion: 'inscripcion',
  },
  {
    id: 'video',
    numero: 5,
    titulo: 'Requisitos del video',
    parrafos: ['El video es obligatorio y tiene que mostrar a la pareja completa, de cuerpo entero, durante todo el baile.'],
    lista: [
      `Duración: hasta ${VIDEO.maxSegundos / 60} minutos [valor de ejemplo].`,
      `Formato: ${VIDEO.formatosTexto} [valor de ejemplo].`,
      `Peso máximo: ${VIDEO.maxMB} MB [valor de ejemplo].`,
      'Toma continua, sin cortes ni efectos de edición.',
      'Grabado para esta edición del campeonato.',
    ],
  },
  {
    id: 'jurado',
    numero: 6,
    titulo: 'Jurado y criterios',
    parrafos: [
      'Un jurado especializado evalúa cada video y, después, la final en vivo. Su integración se anuncia antes del cierre de la convocatoria [a definir].',
      'Criterios de ejemplo: desempeño, técnica, musicalidad, vestimenta y, en escenario, coreografía y puesta en escena. El jurado elige a los finalistas de cada categoría y sus decisiones son inapelables.',
    ],
  },
  {
    id: 'etapas',
    numero: 7,
    titulo: 'Etapas',
    parrafos: [],
    lista: [
      'Convocatoria: las parejas se inscriben y suben su video.',
      'Preselección por video: el jurado mira todas las inscripciones.',
      'Finalistas: se anuncian por mail y en las redes del campeonato [fecha a definir].',
      `Final en vivo: ${EVENTO.fechaCorta}, ${EVENTO.lugar}.`,
    ],
  },
  {
    id: 'premios',
    numero: 8,
    titulo: 'Premios',
    parrafos: ['Premios por categoría: [a definir por la organización].'],
  },
  {
    id: 'menores',
    numero: 9,
    titulo: 'Menores de edad',
    parrafos: [
      'Los integrantes que tengan menos de 18 años el día de la final participan con la autorización firmada de un adulto responsable, que se adjunta en la inscripción.',
    ],
  },
  {
    id: 'imagen',
    numero: 10,
    titulo: 'Uso de imagen y datos personales',
    parrafos: [
      'Al inscribirse, los integrantes autorizan a la organización a usar los videos y las imágenes de la competencia para difundir el campeonato. Alcance y plazo de la autorización: [a definir].',
      'Los datos personales se usan solo para gestionar el campeonato, según la Ley 25.326 de Protección de Datos Personales.',
    ],
  },
  {
    id: 'descalificacion',
    numero: 11,
    titulo: 'Causas de descalificación',
    parrafos: [],
    lista: [
      'Datos falsos o incompletos en la inscripción.',
      'Videos editados, con cortes o que no muestren a la pareja completa.',
      'Videos de otras ediciones o de otras parejas.',
      'Faltas de respeto hacia otras parejas, el jurado o la organización.',
    ],
  },
  {
    id: 'contacto',
    numero: 12,
    titulo: 'Contacto para consultas',
    parrafos: ['Las consultas sobre las bases se responden por mail o por WhatsApp: [mail / WhatsApp del campeonato].'],
    accion: 'contacto',
  },
]

/** Texto completo de los términos del paso 3 de la inscripción. */
export const TERMINOS = REGLAMENTO.flatMap((s) => [`${s.numero}. ${s.titulo}`, ...s.parrafos, ...(s.lista ?? []).map((l) => `• ${l}`)])

import type { CategoriaId } from './types'

/** Datos del evento. Lo que está en el pedido va literal; lo que falta queda en null y se muestra "a definir". */
export const EVENTO = {
  nombre: 'Mundial de Baile de Cuarteto',
  ciudad: 'San Francisco, Córdoba',
  // En la reunión del 14/12/2026 se dijo que la final pasó del 19 y 20 de marzo al 19 y 20 de abril (a confirmar:
  // caen lunes y martes, por eso no se muestra el día de la semana).
  fechaCorta: '19 y 20 de abril de 2027',
  fechaLarga: '19 y 20 de abril · 2027',
  fechaDias: '19 y 20',
  fechaMes: 'de abril',
  /** Día de la final: contra esta fecha se calcula si un integrante es menor de edad. */
  final: '2027-04-19',
  lugar: 'Gigante Bomberos',
  direccion: 'Av. Garibaldi 306, esquina Independencia',
  coords: { lat: -31.42776, lon: -62.07756 },
  cierreConvocatoria: null as string | null,
  aperturaConvocatoria: null as string | null,
  rangosEdad: null as string | null,
  contacto: { mail: null as string | null, whatsapp: null as string | null, instagram: null as string | null },
  produccion: ['Municipalidad de San Francisco', 'Bomberos Voluntarios', 'Gigante Bomberos'],
  comercializacion: ['Sicchar Consultoría'],
  descripcion:
    'Parejas de todo el país compiten en dos categorías. Se postulan con un video, un jurado elige a los finalistas y la gran final se baila en vivo, frente al público, con un show de cuarteto.',
}

export const mapaUrl = `https://www.openstreetmap.org/?mlat=${EVENTO.coords.lat}&mlon=${EVENTO.coords.lon}#map=18/${EVENTO.coords.lat}/${EVENTO.coords.lon}`
export const mapaEmbed = (() => {
  const { lat, lon } = EVENTO.coords
  const d = 0.0035
  return `https://www.openstreetmap.org/export/embed.html?bbox=${lon - d}%2C${lat - d / 1.6}%2C${lon + d}%2C${lat + d / 1.6}&layer=mapnik&marker=${lat}%2C${lon}`
})()

/** Requisitos del video. Son de ejemplo: los define el reglamento. */
export const VIDEO = {
  maxMB: 500,
  maxSegundos: 180,
  formatos: ['video/mp4', 'video/quicktime', 'video/webm'],
  formatosTexto: 'MP4, MOV o WEBM',
}

export type Categoria = {
  id: CategoriaId
  numero: 1 | 2
  nombre: string
  corta: string
  queEs: string
  evalua: string[]
  comparativa: { formato: string; parejas: string; musica: string; estilo: string }
  foto: string
}

export const CATEGORIAS: Record<CategoriaId, Categoria> = {
  pista: {
    id: 'pista',
    numero: 1,
    nombre: 'Cuarteto de pista',
    corta: 'El baile popular, de ronda y sin saltos. Diez parejas a la vez girando contra el reloj, sin elegir la música.',
    queEs:
      'Es el cuarteto de los bailes: la ronda que gira contra el reloj, el paso de siempre y la conexión de la pareja. Diez parejas bailan a la vez en la pista, sin saber qué tema va a sonar.',
    evalua: ['Conexión de la pareja', 'Musicalidad y tiempo', 'Circulación en la ronda', 'Elegancia y vestimenta'],
    comparativa: { formato: 'Ronda en la pista', parejas: 'Diez a la vez', musica: 'No la eligen', estilo: 'Popular, sin saltos' },
    foto: '/fotos/pista.webp',
  },
  escenario: {
    id: 'escenario',
    numero: 2,
    nombre: 'Cuarteto de escenario',
    corta: 'Coreografía libre y acrobática. Cada pareja se juega todo en una canción, sola frente al público y al jurado.',
    queEs:
      'Es el cuarteto como espectáculo: una coreografía pensada para el escenario, con figuras, saltos y acrobacias. La pareja baila sola una canción, frente al público y al jurado.',
    evalua: ['Coreografía y puesta en escena', 'Técnica y figuras acrobáticas', 'Interpretación', 'Vestuario'],
    comparativa: { formato: 'Coreografía en el escenario', parejas: 'Una sola', musica: 'Una canción', estilo: 'Libre y acrobático' },
    foto: '/fotos/escenario.webp',
  },
}

export const PASOS_PARTICIPAR = [
  { n: '01', titulo: 'Inscribite', texto: 'Completá tus datos y los de tu pareja en el formulario oficial.' },
  { n: '02', titulo: 'Subí tu video', texto: 'Cargá el video de tu baile, en la categoría que elijas.' },
  { n: '03', titulo: 'El jurado elige', texto: 'El jurado mira cada video y selecciona a los finalistas.' },
  { n: '04', titulo: 'La final en vivo', texto: 'Los finalistas bailan en el Gigante Bomberos, frente al público.' },
]

export const PROVINCIAS = [
  'Buenos Aires', 'Ciudad Autónoma de Buenos Aires', 'Catamarca', 'Chaco', 'Chubut', 'Córdoba', 'Corrientes', 'Entre Ríos',
  'Formosa', 'Jujuy', 'La Pampa', 'La Rioja', 'Mendoza', 'Misiones', 'Neuquén', 'Río Negro', 'Salta', 'San Juan', 'San Luis',
  'Santa Cruz', 'Santa Fe', 'Santiago del Estero', 'Tierra del Fuego', 'Tucumán',
]

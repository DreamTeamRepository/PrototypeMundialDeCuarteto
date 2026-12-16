export type CategoriaId = 'pista' | 'escenario'

export type Integrante = {
  nombre: string
  apellido: string
  dni: string
  nacimiento: string
  email: string
  celular: string
  ciudad: string
  provincia: string
}

export type AdultoResponsable = {
  nombre: string
  dni: string
  vinculo: string
  celular: string
  /** Nombre del archivo de la autorización firmada. */
  autorizacion: string
}

export type VideoInfo = {
  nombre: string
  tipo: string
  bytes: number
  segundos: number
  /** Clave del archivo en IndexedDB. Las inscripciones de ejemplo no tienen. */
  blobKey?: string
}

export type Estado = 'recibida' | 'preseleccionada' | 'finalista' | 'no-seleccionada'

/** Una pareja anotada en una categoría, con su video (ver GLOSSARY.md). */
export type Inscripcion = {
  id: string
  codigo: string
  categoria: CategoriaId
  nombrePareja: string
  integrantes: [Integrante, Integrante]
  /** Por integrante menor de edad, en el mismo orden. */
  responsables: (AdultoResponsable | null)[]
  video: VideoInfo
  aceptaciones: { reglamento: boolean; imagen: boolean; datos: boolean }
  creada: string
  estado: Estado
  ejemplo?: boolean
}

export type Borrador = {
  id: string
  categoria: CategoriaId | null
  nombrePareja: string
  integrantes: [Integrante, Integrante]
  responsables: (AdultoResponsable | null)[]
  video: VideoInfo | null
  aceptaciones: { reglamento: boolean; imagen: boolean; datos: boolean }
}

/* Jurado y evaluación (ver el modelo de evaluación del jurado en el vault). */

export type Rol = 'organizacion' | 'jurado' | 'auditor'

/** Sesión simulada: en la demo se entra eligiendo una cuenta de ejemplo. */
export type Sesion = { rol: Rol; nombre: string; email: string; juradoId?: string }

export type Jurado = { id: string; nombre: string; email: string; categorias: CategoriaId[]; activo: boolean }

/** Un video asignado a un jurado. `tercero`: se sumó por discrepancia entre los dos primeros. */
export type Asignacion = {
  id: string
  inscripcionId: string
  juradoId: string
  creada: string
  estado: 'pendiente' | 'evaluada' | 'excusada'
  motivoExcusa?: string
  tercero?: boolean
}

/** Puntaje de 1 a 10 por criterio, en el orden de `CATEGORIAS[c].evalua`. */
export type Evaluacion = { asignacionId: string; puntajes: number[]; comentario: string; fecha: string }

export type ConfigJurado = {
  /** Jurados por video. */
  juradosPorVideo: number
  /** Diferencia (sobre 10) a partir de la cual se suma un tercer jurado. */
  umbral: number
  /** Preseleccionadas por categoría. */
  cupo: number
  /** Compensa jurados más duros o más blandos. */
  normalizar: boolean
}

/** Registro de auditoría: solo se agregan filas. */
export type EntradaAuditoria = { id: string; fecha: string; usuario: string; accion: string; detalle: string }

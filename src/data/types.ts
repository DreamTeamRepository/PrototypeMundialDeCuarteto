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

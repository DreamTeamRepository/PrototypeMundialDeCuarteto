import type { Asignacion, CategoriaId, EntradaAuditoria, Evaluacion, Inscripcion, Integrante, Jurado, Sesion } from './types'
import { CATEGORIAS, EVENTO } from './evento'
import { edadAl } from '@/lib/fechas'

/** Datos de ejemplo de la demo. Todo ficticio. */

/** Cuentas para entrar a la demo: se muestran en /login y en el README. */
export const CUENTAS_DEMO: (Sesion & { descripcion: string })[] = [
  { rol: 'organizacion', nombre: 'Marina Sosa', email: 'organizacion@mundial.demo', descripcion: 'Organización: inscripciones, jurado, ranking, finalistas y auditoría' },
  { rol: 'jurado', nombre: 'Laura Funes', email: 'laura.funes@jurado.demo', juradoId: 'j-1', descripcion: 'Jurado de pista y escenario' },
  { rol: 'jurado', nombre: 'Diego Arce', email: 'diego.arce@jurado.demo', juradoId: 'j-2', descripcion: 'Jurado de pista' },
  { rol: 'jurado', nombre: 'Paula Méndez', email: 'paula.mendez@jurado.demo', juradoId: 'j-3', descripcion: 'Jurado de escenario' },
  { rol: 'jurado', nombre: 'Hernán Rivas', email: 'hernan.rivas@jurado.demo', juradoId: 'j-4', descripcion: 'Jurado de pista y escenario' },
  { rol: 'auditor', nombre: 'Auditoría municipal', email: 'auditoria@mundial.demo', descripcion: 'Solo lectura: ve todo, no cambia nada' },
]

export const JURADOS_DEMO: Jurado[] = [
  { id: 'j-1', nombre: 'Laura Funes', email: 'laura.funes@jurado.demo', categorias: ['pista', 'escenario'], activo: true },
  { id: 'j-2', nombre: 'Diego Arce', email: 'diego.arce@jurado.demo', categorias: ['pista'], activo: true },
  { id: 'j-3', nombre: 'Paula Méndez', email: 'paula.mendez@jurado.demo', categorias: ['escenario'], activo: true },
  { id: 'j-4', nombre: 'Hernán Rivas', email: 'hernan.rivas@jurado.demo', categorias: ['pista', 'escenario'], activo: true },
]

type Fila = [string, string, string, string, string, string, CategoriaId, number, string?]

const FILAS: Fila[] = [
  ['Lucía Ferreyra', 'Matías Ledesma', 'Córdoba', 'Córdoba', '2001-04-12', '1999-08-30', 'pista', 14, 'Los del Abasto'],
  ['Camila Ortiz', 'Nicolás Bustos', 'San Francisco', 'Córdoba', '1998-11-02', '1997-01-19', 'escenario', 14, 'Fuego Cordobés'],
  ['Valentina Paz', 'Joaquín Ríos', 'Rosario', 'Santa Fe', '2003-06-21', '2002-02-14', 'pista', 13],
  ['Florencia Godoy', 'Agustín Peralta', 'Villa María', 'Córdoba', '2000-09-09', '2000-03-03', 'escenario', 13, 'Tunga Tunga'],
  ['Micaela Sosa', 'Franco Medina', 'La Plata', 'Buenos Aires', '1995-12-24', '1994-05-05', 'pista', 12],
  ['Rocío Luna', 'Tomás Acosta', 'Río Cuarto', 'Córdoba', '2010-07-15', '2009-10-01', 'escenario', 12, 'Chispitas'],
  ['Antonella Vera', 'Lautaro Molina', 'Santa Fe', 'Santa Fe', '1999-02-28', '1998-12-12', 'pista', 11],
  ['Julieta Herrera', 'Facundo Romero', 'Mendoza', 'Mendoza', '2002-08-08', '2001-04-04', 'escenario', 11],
  ['Sofía Domínguez', 'Bruno Castro', 'Jesús María', 'Córdoba', '1990-03-17', '1988-06-06', 'pista', 10, 'Los de Siempre'],
  ['Martina Aguirre', 'Ezequiel Suárez', 'Tucumán', 'Tucumán', '2004-01-30', '2003-09-25', 'escenario', 10],
  ['Agustina Correa', 'Gonzalo Navarro', 'Paraná', 'Entre Ríos', '1997-05-11', '1996-11-11', 'pista', 9],
  ['Milagros Benítez', 'Leandro Figueroa', 'Bell Ville', 'Córdoba', '2001-10-20', '2000-07-07', 'escenario', 9],
  ['Carla Quiroga', 'Ramiro Ojeda', 'Neuquén', 'Neuquén', '1993-04-01', '1992-02-02', 'pista', 8],
  ['Abril Giménez', 'Santiago Maldonado', 'Morteros', 'Córdoba', '2011-05-05', '2010-12-01', 'pista', 8, 'Pasito a Pasito'],
  ['Brenda Cabrera', 'Mauro Ponce', 'Salta', 'Salta', '1996-09-14', '1995-03-29', 'escenario', 7],
  ['Daiana Villalba', 'Cristian Toledo', 'Arroyito', 'Córdoba', '1989-08-22', '1987-10-10', 'pista', 7],
  ['Noelia Pereyra', 'Damián Arias', 'Villa Carlos Paz', 'Córdoba', '1994-06-18', '1993-01-27', 'escenario', 6, 'La Ronda'],
  ['Yamila Torres', 'Sebastián Luque', 'Mar del Plata', 'Buenos Aires', '2000-02-11', '1999-11-30', 'pista', 6],
  ['Priscila Ramos', 'Walter Gauna', 'Santiago del Estero', 'Santiago del Estero', '1992-12-05', '1991-08-16', 'escenario', 5],
  ['Celeste Moyano', 'Iván Barrios', 'Las Varillas', 'Córdoba', '2005-03-22', '2004-06-09', 'pista', 5, 'Corazón Cuartetero'],
  ['Romina Ávila', 'Pablo Carrizo', 'San Juan', 'San Juan', '1991-07-07', '1990-04-14', 'escenario', 4],
  ['Tamara Vázquez', 'Diego Paredes', 'Freyre', 'Córdoba', '1998-01-25', '1997-05-02', 'pista', 4],
  ['Lorena Núñez', 'Javier Olmos', 'Córdoba', 'Córdoba', '1987-10-31', '1986-09-19', 'escenario', 3, 'Mil Vueltas'],
  ['Ayelén Ríos', 'Marcos Sánchez', 'Villa María', 'Córdoba', '2006-08-14', '2006-02-20', 'pista', 3],
  ['Gisela Fernández', 'Rodrigo Ibarra', 'Resistencia', 'Chaco', '1995-05-19', '1994-12-03', 'escenario', 2],
  ['Aldana Coria', 'Emiliano Vera', 'Devoto', 'Córdoba', '2002-11-11', '2001-07-23', 'pista', 2],
  ['Luciana Peralta', 'Hugo Domínguez', 'Rafaela', 'Santa Fe', '1999-04-04', '1998-08-08', 'escenario', 1],
  ['Valeria Castro', 'Alan Molina', 'San Francisco', 'Córdoba', '2008-09-30', '2008-01-15', 'pista', 1, 'Los Pibes del Gigante'],
  ['Natalia Juárez', 'Germán Ruiz', 'Córdoba', 'Córdoba', '1993-02-17', '1992-10-05', 'escenario', 1],
  ['Silvina Prado', 'Esteban Luna', 'Brinkmann', 'Córdoba', '1996-06-06', '1995-09-09', 'pista', 1],
]

const sinTildes = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '')

function persona(nombreCompleto: string, ciudad: string, provincia: string, nacimiento: string, i: number): Integrante {
  const [nombre, ...resto] = nombreCompleto.split(' ')
  const apellido = resto.join(' ')
  return {
    nombre,
    apellido,
    dni: String(30000000 + ((i * 7919) % 15000000)),
    nacimiento,
    email: `${sinTildes(`${nombre}.${apellido}`).toLowerCase()}@ejemplo.com`,
    celular: `351 5${String(100 + ((i * 37) % 900))}-${String(1000 + ((i * 97) % 9000))}`,
    ciudad,
    provincia,
  }
}

export function seedInscripciones(hoy: Date): Inscripcion[] {
  return FILAS.map(([a, b, ciudad, provincia, nacA, nacB, categoria, diasAtras, nombrePareja], i) => ({
    id: `ej-${i + 1}`,
    codigo: `MBC-${String(i + 1).padStart(4, '0')}`,
    categoria,
    nombrePareja: nombrePareja ?? '',
    integrantes: [persona(a, ciudad, provincia, nacA, i * 2 + 1), persona(b, ciudad, provincia, nacB, i * 2 + 2)],
    responsables: [nacA, nacB].map((n) =>
      edadAl(n, EVENTO.final) < 18
        ? { nombre: 'Adulto de ejemplo', dni: '25111222', vinculo: 'Madre', celular: '3564 400-000', autorizacion: 'autorizacion.pdf' }
        : null,
    ),
    video: { nombre: `video-${i + 1}.mp4`, tipo: 'video/mp4', bytes: (80 + ((i * 37) % 300)) * 1048576, segundos: 95 + ((i * 13) % 80) },
    aceptaciones: { reglamento: true, imagen: true, datos: true },
    creada: new Date(hoy.getTime() - diasAtras * 86400000 - (i % 5) * 3600000).toISOString(),
    estado: 'recibida',
    ejemplo: true,
  }))
}

const ORGANIZACION = 'Marina Sosa (organización)'
const clamp = (n: number) => Math.max(1, Math.min(10, Math.round(n)))

/** Puntajes de ejemplo: una "calidad" por pareja, con el sesgo de cada jurado y de cada criterio. */
function puntajes(calidad: number, sesgo: number, categoria: CategoriaId) {
  return CATEGORIAS[categoria].evalua.map((_, c) => clamp(calidad + sesgo + [0, -0.6, 0.5, 0.1][c]))
}

/**
 * Reparto y evaluaciones a medio hacer, para que la demo arranque con algo que mostrar: la mayoría evaluadas por los
 * dos jurados, algunas a medias, las más nuevas sin evaluar, una discrepancia con tercer jurado y una excusa.
 */
export function seedEvaluacion(inscripciones: Inscripcion[], hoy: Date) {
  const asignaciones: Asignacion[] = []
  const evaluaciones: Evaluacion[] = []
  const auditoria: EntradaAuditoria[] = []
  const ahora = hoy.getTime()
  const enHoras = (base: string, h: number) => new Date(Math.min(ahora - 3600000, Date.parse(base) + h * 3600000)).toISOString()
  const log = (fecha: string, usuario: string, accion: string, detalle: string) =>
    auditoria.push({ id: `au-${auditoria.length + 1}`, fecha, usuario, accion, detalle })
  const sesgos: Record<string, number> = { 'j-1': 0.3, 'j-2': -0.5, 'j-3': 0.1, 'j-4': -0.2 }
  const nombre = (id: string) => JURADOS_DEMO.find((j) => j.id === id)!.nombre

  const inicio = new Date(ahora - 15 * 86400000).toISOString()
  JURADOS_DEMO.forEach((j, n) => log(enHoras(inicio, n), ORGANIZACION, 'Alta de jurado', `${j.nombre} (${j.categorias.map((c) => CATEGORIAS[c].nombre).join(' y ')})`))

  const orden = [...inscripciones].sort((a, b) => a.creada.localeCompare(b.creada))
  const porCategoria: Record<CategoriaId, number> = { pista: 0, escenario: 0 }
  orden.forEach((insc, i) => {
    const pool = JURADOS_DEMO.filter((j) => j.categorias.includes(insc.categoria)).map((j) => j.id)
    const k = porCategoria[insc.categoria]++
    const elegidos = [pool[k % pool.length], pool[(k + 1) % pool.length]]
    const resto = pool.find((p) => !elegidos.includes(p))!
    const calidad = 5.6 + ((i * 37) % 38) / 10
    const nuevas = orden.length - i
    const asignar = (juradoId: string, tercero = false) => {
      const a: Asignacion = { id: `as-${asignaciones.length + 1}`, inscripcionId: insc.id, juradoId, creada: enHoras(insc.creada, 1), estado: 'pendiente', tercero }
      asignaciones.push(a)
      log(a.creada, 'Sistema', tercero ? 'Tercer jurado' : 'Asignación automática', `${insc.codigo} → ${nombre(juradoId)}`)
      return a
    }
    const evaluar = (a: Asignacion, ajuste = 0, horas = 26) => {
      a.estado = 'evaluada'
      const fecha = enHoras(insc.creada, horas)
      const p = puntajes(calidad + ajuste, sesgos[a.juradoId], insc.categoria)
      evaluaciones.push({ asignacionId: a.id, puntajes: p, comentario: '', fecha })
      log(fecha, nombre(a.juradoId), 'Puntaje', `${insc.codigo}: ${p.join(' · ')}`)
    }

    const [a1, a2] = elegidos.map((j) => asignar(j))
    if (nuevas <= 6) return // las más nuevas: sin evaluar
    if (nuevas <= 10) {
      evaluar(a1)
      return
    }
    if (i === 5) {
      // Excusa: el primer jurado conoce a la pareja y el video pasa al que queda.
      a1.estado = 'excusada'
      a1.motivoExcusa = 'Conozco a la pareja: fueron alumnos míos.'
      log(enHoras(insc.creada, 5), nombre(a1.juradoId), 'Excusa', `${insc.codigo}: ${a1.motivoExcusa}`)
      const a3 = asignar(resto)
      evaluar(a2)
      evaluar(a3, 0, 30)
      return
    }
    if (i === 8) {
      // Discrepancia: los dos primeros difieren más que el umbral y se suma un tercero, que todavía no evaluó.
      evaluar(a1, 0.8)
      evaluar(a2, -3.4, 28)
      asignar(resto, true)
      return
    }
    evaluar(a1)
    evaluar(a2, 0, 30)
  })
  auditoria.sort((a, b) => b.fecha.localeCompare(a.fecha))
  return { asignaciones, evaluaciones, auditoria }
}

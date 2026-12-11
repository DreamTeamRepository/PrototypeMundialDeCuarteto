import type { CategoriaId, Estado, Inscripcion, Integrante } from './types'
import { EVENTO } from './evento'
import { edadAl } from '@/lib/fechas'

/** Inscripciones de ejemplo para el panel. Todo ficticio. */
type Fila = [string, string, string, string, string, string, CategoriaId, Estado, number, string?]

const FILAS: Fila[] = [
  ['Lucía Ferreyra', 'Matías Ledesma', 'Córdoba', 'Córdoba', '2001-04-12', '1999-08-30', 'pista', 'preseleccionada', 1, 'Los del Abasto'],
  ['Camila Ortiz', 'Nicolás Bustos', 'San Francisco', 'Córdoba', '1998-11-02', '1997-01-19', 'escenario', 'finalista', 1, 'Fuego Cordobés'],
  ['Valentina Paz', 'Joaquín Ríos', 'Rosario', 'Santa Fe', '2003-06-21', '2002-02-14', 'pista', 'recibida', 2],
  ['Florencia Godoy', 'Agustín Peralta', 'Villa María', 'Córdoba', '2000-09-09', '2000-03-03', 'escenario', 'preseleccionada', 2, 'Tunga Tunga'],
  ['Micaela Sosa', 'Franco Medina', 'La Plata', 'Buenos Aires', '1995-12-24', '1994-05-05', 'pista', 'recibida', 3],
  ['Rocío Luna', 'Tomás Acosta', 'Río Cuarto', 'Córdoba', '2010-07-15', '2009-10-01', 'escenario', 'recibida', 3, 'Chispitas'],
  ['Antonella Vera', 'Lautaro Molina', 'Santa Fe', 'Santa Fe', '1999-02-28', '1998-12-12', 'pista', 'no-seleccionada', 4],
  ['Julieta Herrera', 'Facundo Romero', 'Mendoza', 'Mendoza', '2002-08-08', '2001-04-04', 'escenario', 'recibida', 4],
  ['Sofía Domínguez', 'Bruno Castro', 'Jesús María', 'Córdoba', '1990-03-17', '1988-06-06', 'pista', 'finalista', 5, 'Los de Siempre'],
  ['Martina Aguirre', 'Ezequiel Suárez', 'Tucumán', 'Tucumán', '2004-01-30', '2003-09-25', 'escenario', 'recibida', 5],
  ['Agustina Correa', 'Gonzalo Navarro', 'Paraná', 'Entre Ríos', '1997-05-11', '1996-11-11', 'pista', 'recibida', 6],
  ['Milagros Benítez', 'Leandro Figueroa', 'Bell Ville', 'Córdoba', '2001-10-20', '2000-07-07', 'escenario', 'preseleccionada', 6],
  ['Carla Quiroga', 'Ramiro Ojeda', 'Neuquén', 'Neuquén', '1993-04-01', '1992-02-02', 'pista', 'recibida', 7],
  ['Abril Giménez', 'Santiago Maldonado', 'Morteros', 'Córdoba', '2011-05-05', '2010-12-01', 'pista', 'recibida', 7, 'Pasito a Pasito'],
  ['Brenda Cabrera', 'Mauro Ponce', 'Salta', 'Salta', '1996-09-14', '1995-03-29', 'escenario', 'recibida', 8],
  ['Daiana Villalba', 'Cristian Toledo', 'Arroyito', 'Córdoba', '1989-08-22', '1987-10-10', 'pista', 'preseleccionada', 9],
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
  return FILAS.map(([a, b, ciudad, provincia, nacA, nacB, categoria, estado, diasAtras, nombrePareja], i) => ({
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
    creada: new Date(hoy.getTime() - diasAtras * 86400000 - i * 3600000).toISOString(),
    estado,
    ejemplo: true,
  }))
}

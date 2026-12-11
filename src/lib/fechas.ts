/** Fechas como texto AAAA-MM-DD. */

/** Edad cumplida en una fecha. */
export function edadAl(nacimiento: string, fecha: string) {
  const [an, mn, dn] = nacimiento.split('-').map(Number)
  const [af, mf, df] = fecha.split('-').map(Number)
  return af - an - (mf < mn || (mf === mn && df < dn) ? 1 : 0)
}

export const esFechaValida = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(new Date(`${s}T12:00:00`).getTime())

const corta = new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'short' })
const conHora = new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
const larga = new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'long', year: 'numeric' })

export const fechaCorta = (iso: string) => corta.format(new Date(iso))
export const fechaConHora = (iso: string) => conHora.format(new Date(iso))
export const fechaLarga = (iso: string) => larga.format(new Date(iso.length === 10 ? `${iso}T12:00:00` : iso))

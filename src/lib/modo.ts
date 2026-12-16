/**
 * Modo de la compilación. `pnpm build` arma el prototipo completo (demo); `pnpm build:anuncio` arma la landing de la
 * etapa 1: las tres páginas sin inscripción ni panel, sin la marca de demo, y con los botones de inscripción llevando
 * a las bases.
 */
export const ANUNCIO = import.meta.env.MODE === 'anuncio'

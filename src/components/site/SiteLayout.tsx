import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import { Footer } from './Footer'
import { Header } from './Header'

/** Las tres páginas del sitio: menú fijo, contenido y pie. */
export function SiteLayout() {
  const { pathname, hash } = useLocation()

  // Al llegar con #pista o #escenario (desde las tarjetas del inicio), la página abre ubicada en esa categoría.
  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      return
    }
    const t = setTimeout(() => document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({ behavior: 'instant', block: 'start' }), 30)
    return () => clearTimeout(t)
  }, [pathname, hash])

  return (
    <>
      <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:rounded-full focus:bg-amarillo focus:px-4 focus:py-2 focus:font-bold focus:text-tinta">
        Saltar al contenido
      </a>
      <Header />
      <main id="contenido">
        <Outlet />
      </main>
      <Footer />
    </>
  )
}

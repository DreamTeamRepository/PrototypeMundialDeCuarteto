import { AnimatePresence, motion } from 'motion/react'
import { Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { ButtonLink } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { LogoChico } from './Logo'

const NAV = [
  { to: '/categorias', label: 'Categorías' },
  { to: '/reglamento', label: 'Reglamento' },
  { to: '#contacto', label: 'Contacto' },
]

/** Menú fijo de todas las páginas: logo · Categorías · Reglamento · Contacto · "Inscríbete aquí". */
export function Header() {
  const [scrolled, setScrolled] = useState(false)
  const { pathname } = useLocation()
  // El menú del celular queda abierto solo en la página donde se abrió: navegar lo cierra.
  const [abiertoEn, setAbiertoEn] = useState<string | null>(null)
  const open = abiertoEn === pathname
  const setOpen = (v: boolean) => setAbiertoEn(v ? pathname : null)

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  const irAContacto = (e: React.MouseEvent) => {
    e.preventDefault()
    setOpen(false)
    document.getElementById('contacto')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <header className={cn('no-print fixed inset-x-0 top-0 z-40 transition-[background-color,box-shadow] duration-300', scrolled || open ? 'bg-tinta/95 shadow-[0_8px_30px_-12px_rgb(0_0_0/0.6)] backdrop-blur' : 'bg-gradient-to-b from-tinta/70 to-transparent')}>
      <div className="frame flex h-[76px] max-w-[1240px] items-center justify-between gap-6 text-crema">
        <Link to="/" aria-label="Mundial de Baile de Cuarteto, inicio" className="rounded-md">
          <LogoChico />
        </Link>
        <nav aria-label="Principal" className="hidden items-center gap-9 md:flex">
          {NAV.map((n) =>
            n.to.startsWith('#') ? (
              <a key={n.to} href={n.to} onClick={irAContacto} className="text-[13px] font-semibold tracking-[0.18em] uppercase opacity-90 transition hover:opacity-100 hover:text-amarillo">
                {n.label}
              </a>
            ) : (
              <NavLink key={n.to} to={n.to} className={({ isActive }) => cn('text-[13px] font-semibold tracking-[0.18em] uppercase transition hover:text-amarillo', isActive ? 'text-amarillo' : 'opacity-90')}>
                {n.label}
              </NavLink>
            ),
          )}
          <ButtonLink to="/inscripcion" size="sm" className="px-5">
            Inscríbete aquí
          </ButtonLink>
        </nav>
        <div className="flex items-center gap-2 md:hidden">
          <ButtonLink to="/inscripcion" size="sm" className="h-9 px-3.5 text-xs">
            Inscríbete
          </ButtonLink>
          <button onClick={() => setOpen(!open)} className="grid size-10 place-items-center rounded-full hover:bg-white/10" aria-expanded={open} aria-controls="menu-movil" aria-label={open ? 'Cerrar menú' : 'Abrir menú'}>
            {open ? <X className="size-6" aria-hidden /> : <Menu className="size-6" aria-hidden />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav
            id="menu-movil"
            aria-label="Principal"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
            className="overflow-hidden border-t border-white/10 md:hidden"
          >
            <div className="frame flex flex-col py-3 text-crema">
              {NAV.map((n) =>
                n.to.startsWith('#') ? (
                  <a key={n.to} href={n.to} onClick={irAContacto} className="py-3 text-lg font-bold uppercase">
                    {n.label}
                  </a>
                ) : (
                  <NavLink key={n.to} to={n.to} className={({ isActive }) => cn('py-3 text-lg font-bold uppercase', isActive && 'text-amarillo')}>
                    {n.label}
                  </NavLink>
                ),
              )}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}

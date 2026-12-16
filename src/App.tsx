import { MotionConfig } from 'motion/react'
import { lazy, Suspense, type ReactNode } from 'react'
import { createBrowserRouter, Navigate, Outlet, RouterProvider, type RouteObject } from 'react-router'
import { SiteLayout } from '@/components/site/SiteLayout'
import { Toaster } from '@/components/ui/overlay'
import { Categorias } from '@/screens/Categorias'
import { Inicio } from '@/screens/Inicio'
import { Reglamento } from '@/screens/Reglamento'

const cargando = <div className="min-h-dvh bg-bg" aria-busy="true" />
const conCarga = (el: ReactNode) => <Suspense fallback={cargando}>{el}</Suspense>

/*
 * La demo (inscripción, login, panel, jurado y su store) se carga aparte. La comparación va acá y no en `lib/modo.ts`:
 * Vite la reemplaza por un literal, la rama de la demo desaparece en la landing de anuncio y su código no se incluye.
 */
const ES_DEMO = import.meta.env.MODE !== 'anuncio'
const DemoExtras = !ES_DEMO ? null : lazy(() => import('@/screens/demo').then((m) => ({ default: m.DemoExtras })))

function rutasDemo(): RouteObject[] {
  const Inscripcion = lazy(() => import('@/screens/inscripcion/Inscripcion').then((m) => ({ default: m.Inscripcion })))
  const Login = lazy(() => import('@/screens/Login').then((m) => ({ default: m.Login })))
  const Panel = lazy(() => import('@/screens/demo').then((m) => ({ default: m.PanelProtegido })))
  const Jurado = lazy(() => import('@/screens/demo').then((m) => ({ default: m.JuradoProtegido })))
  return [
    { path: '/inscripcion', element: conCarga(<Inscripcion />) },
    { path: '/login', element: conCarga(<Login />) },
    { path: '/organizacion', element: conCarga(<Panel />) },
    { path: '/jurado', element: conCarga(<Jurado />) },
  ]
}

function Raiz() {
  return (
    <>
      <Outlet />
      {DemoExtras && (
        <Suspense fallback={null}>
          <DemoExtras />
        </Suspense>
      )}
      <Toaster />
    </>
  )
}

const router = createBrowserRouter([
  {
    element: <Raiz />,
    children: [
      {
        element: <SiteLayout />,
        children: [
          { path: '/', element: <Inicio /> },
          { path: '/categorias', element: <Categorias /> },
          { path: '/reglamento', element: <Reglamento /> },
        ],
      },
      // En la landing de anuncio la inscripción, el login y los paneles no existen: cualquier enlace viejo vuelve al inicio.
      ...(ES_DEMO ? rutasDemo() : []),
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <RouterProvider router={router} />
    </MotionConfig>
  )
}

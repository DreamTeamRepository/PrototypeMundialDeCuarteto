# AGENTS.md · PrototypeMundialDeCuarteto

Prototipo descartable de venta: sitio e inscripción del Mundial de Baile de Cuarteto (San Francisco, Córdoba) para la
Municipalidad, vía el Cluster Tecnológico San Francisco. Repo **público**. Ver `README.md` para el qué y las vistas, y
`GLOSSARY.md` para el vocabulario (pareja, inscripción, convocatoria, preselección, finalista).
Pedido original (PDF), research, scripts y capturas: `../Workbench/projects/mundial-cuarteto/2026-12-prototipo-web/`.

## Comandos

- `pnpm dev` · `pnpm build` (incluye `tsc -b`) · `pnpm lint` (oxlint). Antes de commitear: build y lint sin errores ni warnings.
- pnpm, no npm ni yarn. Al agregar dependencias, versiones exactas (`-E`) con al menos 7 días publicadas.
- Recorrido con capturas y axe: `node shoot.mjs` en la carpeta `scripts/` del Workbench, con `pnpm dev --port 5193` corriendo.
- `pnpm test` (vitest, lógica del jurado) y los chequeos de navegador del repo: `pnpm e2e:demo <url>` y `pnpm e2e:anuncio <url>` (con `vite preview` de `dist/` y `dist-anuncio/`; `CHROME` opcional). Los corre el CI.
- Landing de anuncio: `pnpm build:anuncio` (→ `dist-anuncio/`). La publica el CI en cada push a `main` (ver README).

## Estructura

- `src/data/`: `evento.ts` (fechas, lugar, categorías, requisitos del video, lo que falta en `null`), `reglamento.ts` (bases de
  ejemplo; lo que va entre corchetes se muestra como pendiente), `seed.ts` (inscripciones ficticias) y `fotos.ts` (créditos).
- `src/state/store.ts`: estado en `localStorage`, sincronizado entre pestañas. `useDemo` cachea el selector por estado.
  `actions.ts`: borrador, validaciones por paso, confirmar, estados. `selectors.ts`: filtros, resumen y CSV.
- `src/lib/videos.ts`: los videos van a IndexedDB (no entran en `localStorage`).
- `public/brand/logo-mundial.svg`: el logo, vectorizado desde el esquema con `build-logo.mjs` (Workbench). No se edita a mano:
  se regenera, o se reemplaza por el archivo original cuando llegue.
- `src/components/site/`: menú, pie, portada, cinta y bloques compartidos. `components/inscripcion/`: un componente por paso.
- `src/screens/`: `Inicio`, `Categorias`, `Reglamento`, `inscripcion/Inscripcion`, `organizacion/Panel`.
- Exportar desde un archivo de componentes solo componentes: helpers y constantes van a `lib/`, `data/` o `state/`.

## Convenciones

- Sesión simulada y por pestaña (`sessionStorage`; los datos son compartidos): `/organizacion` (organización y auditoría, esta en solo lectura) y `/jurado` piden una cuenta de demo (`CUENTAS_DEMO` en `data/seed.ts`); `RequiereRol` manda al login. Todo lo que cambia la evaluación pasa por `state/actions.ts` y deja una fila en `auditoria` (nunca se edita ni se borra).
- Dos modos de compilación (`src/lib/modo.ts`): demo (por defecto) y anuncio (`--mode anuncio`). Lo de la demo se importa con `lazy` desde `App.tsx` (`screens/demo.tsx`): no importarlo de forma estática desde el sitio, o vuelve a la landing. Los toasts viven en `state/toasts.ts` por lo mismo. Un botón que lleva a la inscripción va con `CtaInscripcion`, nunca con un `ButtonLink` a `/inscripcion` directo: en el modo anuncio tiene que llevar a las bases.

- El pedido manda: la guía (árbol del sitio) gana sobre el esquema cuando no coinciden. Textos del pedido, literales.
- Colores solo vía tokens de `src/index.css`. El amarillo nunca lleva texto blanco. Sobre superficies con texto blanco chico
  van `rosa-fuerte` y `violeta`, no el rosa del esquema (no llega a AA). Solo modo claro.
- Títulos con la clase `titulo` (Inter negra, mayúsculas, apretada); acentos con `serif-acento`.
- Lo que falta definir se muestra con `.pendiente` (`<Dato>` o `[corchetes]` en los textos): nunca inventar fechas, premios ni contactos.
- Fechas `AAAA-MM-DD`. La edad se calcula al día de la final (`EVENTO.final`).
- Nada de backend. Todo lo simulado lo dice (badge DEMO, "Simulado" o toast). Nada de datos reales de personas.
- Sin marca Phyros en el sitio: es el sitio del evento.
- Textos en español rioplatense, salvo el CTA "Inscríbete aquí", que es del pedido.

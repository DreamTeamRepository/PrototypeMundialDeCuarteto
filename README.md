# PrototypeMundialDeCuarteto · Sitio e inscripción del Mundial de Baile de Cuarteto

Prototipo **descartable** del sitio del **Mundial de Baile de Cuarteto** (19 y 20 de abril de 2027, a confirmar; Gigante Bomberos,
San Francisco, Córdoba), armado como propuesta para la Municipalidad de San Francisco. Sigue el árbol del sitio y el esquema
de diseño que mandó la organización: tres páginas propias y una plataforma de inscripción en cinco pasos.

> Todo es front-end con datos de ejemplo. No hay backend, no se manda ningún mail y los videos no salen del navegador
> (`localStorage` + IndexedDB). Las inscripciones del panel son ficticias. Las fotos son de Unsplash, con crédito en el pie,
> hasta tener las del campeonato. El logo está vectorizado desde el esquema (provisional, hasta tener el archivo original).

## Vistas

| Ruta | Qué es |
|---|---|
| `/` | **Inicio**: portada con carrusel, cinta, categorías, "¿Listos para subir a la pista?", el campeonato, del video a la gran final, fecha y lugar con mapa |
| `/categorias` | **Categorías**: pista y escenario una debajo de la otra (`#pista`, `#escenario`), comparativa rápida y acceso al reglamento |
| `/reglamento` | **Reglamento**: 12 puntos con índice que acompaña al leer y "Descargar reglamento PDF" (imprime la página). Texto de ejemplo |
| `/inscripcion` | **Inscripción** en 5 pasos: datos de los dos integrantes (con adulto responsable si hay menores), video con barra de avance, términos, confirmación bloqueada hasta completar 1-3 y pantalla final con el mail simulado. `?categoria=pista` la abre con la categoría elegida |
| `/login` | **Ingreso** con las **cuentas de demo** a la vista (organización, cuatro jurados y auditoría). Google y mail están simulados |
| `/organizacion` | **Panel de la organización** (pide sesión), en pestañas: **Inscripciones** (resumen, filtros, ficha, estado de la evaluación y CSV), **Jurado** (avance por jurado, reparto, discrepancias, alta), **Ranking** (nota por categoría, cupo, finalistas con motivo si se aparta del orden, acta CSV con huella SHA-256), **Auditoría** (registro que solo agrega filas) y **Configuración** (jurados por video, umbral, cupo, normalización). `?tab=` abre una pestaña. La cuenta de auditoría lo ve en solo lectura |
| `/jurado` | **Vista del jurado** (pide sesión): su lote anonimizado (solo código y categoría), avance, puntaje de 1 a 10 por criterio, comentario interno, corrección y excusa |

Las vistas comparten el estado entre pestañas: con la inscripción en una y el panel en otra, la inscripción nueva aparece sola.
Su video queda "procesando" unos segundos (lo que en el sitio real hace el worker) y después entra solo al reparto del jurado.

### Cuentas de demo

Cualquiera puede entrar desde `/login` (o desde el botón **Prototipo · demo**), sin contraseña:

| Cuenta | Rol | Qué ve |
|---|---|---|
| Marina Sosa · `organizacion@mundial.demo` | Organización | Todo el panel |
| Laura Funes · `laura.funes@jurado.demo` | Jurado | Pista y escenario |
| Diego Arce · `diego.arce@jurado.demo` | Jurado | Pista |
| Paula Méndez · `paula.mendez@jurado.demo` | Jurado | Escenario |
| Hernán Rivas · `hernan.rivas@jurado.demo` | Jurado | Pista y escenario |
| Auditoría municipal · `auditoria@mundial.demo` | Auditoría | Todo el panel, en solo lectura |

Los datos de ejemplo (30 inscripciones, el reparto, evaluaciones a medio hacer con una discrepancia y una excusa, y el registro de auditoría) salen de `src/data/seed.ts`. El modelo de evaluación sigue el documento del vault `Modelo de evaluacion del jurado.md`.
El botón **Prototipo · demo** (abajo a la izquierda) lleva a las tres vistas y reinicia la demo.

Lo que falta definir (cierre de la convocatoria, edades, contacto, Instagram, premios) se muestra resaltado como `[a definir]`,
igual que en el esquema. Vocabulario del dominio en [`GLOSSARY.md`](GLOSSARY.md).

## Stack

Vite 8 + React 19 + TypeScript + Tailwind CSS 4 + Motion + lucide-react + react-router, la misma base que `PrototypeSigma`.
Tipografías: Inter (títulos y texto) e Instrument Serif itálica (acentos). El logo es un SVG vectorizado desde el esquema (`public/brand/logo-mundial.svg`, provisional hasta tener el original). Mapa de OpenStreetMap.

## Comandos

```bash
pnpm install
pnpm dev        # http://localhost:5173
pnpm build      # tsc -b + vite build → dist/ (prototipo completo, demo)
pnpm build:anuncio  # landing de anuncio → dist-anuncio/
pnpm test       # vitest: la lógica del jurado (nota, discrepancias, normalización, ranking, reparto)
pnpm e2e:demo http://localhost:5195     # recorrido de la demo en un navegador real (con vite preview de dist/)
pnpm e2e:anuncio http://localhost:5194  # chequeo de la landing (con vite preview de dist-anuncio/)
pnpm lint       # oxlint
pnpm preview
```

## Dos modos

| Modo | Comando | Qué tiene | Dónde |
|---|---|---|---|
| **Demo** (por defecto) | `pnpm build` | Todo: las tres páginas, la inscripción, el panel y el botón "Prototipo · demo" | <https://mundial-cuarteto.phyros.net> |
| **Anuncio** (etapa 1) | `pnpm build:anuncio` | Las tres páginas sin inscripción ni panel y sin la marca de demo. Los botones "Inscríbete aquí" llevan a las bases y dicen "Inscripciones desde [fecha]"; `/inscripcion` y `/organizacion` vuelven al inicio | <https://mundial-cuarteto-landing.phyros.net> (también `mundial-cuarteto-landing.pages.dev`) |

El modo sale de `import.meta.env.MODE` (`src/lib/modo.ts`); los botones de inscripción pasan por `components/site/CtaInscripcion.tsx`. La demo se carga aparte (`lazy` en `App.tsx`): la landing no incluye su código ni sus datos. Los metadatos para compartir (título, URL, imagen) salen de `.env` (demo) y `.env.anuncio` (landing).

## Deploy

Cloudflare Pages, proyecto `mundial-cuarteto` en la cuenta de Phyros, con integración Git: cada push a `main` se publica solo.

| Campo | Valor |
|---|---|
| Build command | `pnpm build` |
| Build output directory | `dist` |
| Variable de entorno | `NODE_VERSION=22` |

- URL: <https://mundial-cuarteto.phyros.net>. Sin `404.html`, Pages sirve `index.html` en cualquier ruta (SPA).
- `public/_headers` y `public/robots.txt` piden no indexar.

### Landing de anuncio

Proyecto de Cloudflare Pages `mundial-cuarteto-landing` (cuenta de Phyros), sin integración con Git, con el dominio
`mundial-cuarteto-landing.phyros.net`. La publica el workflow `.github/workflows/landing.yml` en cada push a `main`, después de
`lint`, `test`, los dos builds y los chequeos de navegador. El token (`CLOUDFLARE_API_TOKEN`, solo **Cloudflare Pages: Edit**,
copia en Infisical `/PrototypeMundialDeCuarteto`) es un secreto del environment `production`, que solo acepta la rama `main`;
`CLOUDFLARE_ACCOUNT_ID` es una variable del repo. A mano:

```bash
pnpm build:anuncio
npx wrangler pages deploy dist-anuncio --project-name mundial-cuarteto-landing --branch main
```

Sigue con `noindex` (`public/_headers`, `public/robots.txt` e `index.html`). Para publicarla en el dominio del evento: sacar esos tres, agregar el dominio en el proyecto de Pages y que la Municipalidad cree el CNAME.

# CAA + RA

Aplicación web para la **Comunicación Aumentativa y Alternativa (CAA)** con **Realidad Aumentada (RA)**. Permite preparar tarjetas de pictogramas imprimibles y, al enfocarlas con la cámara, ver vídeos explicativos de cada acción.

## Funcionalidades

- **Realidad aumentada (`/ar`)**: la cámara reconoce las tarjetas impresas (MindAR) y muestra sobre ellas un vídeo explicativo de la acción. Incluye:
  - Galería deslizante de pictogramas para reproducir cualquier vídeo manualmente, en modo 2D flotante.
  - Cuenta regresiva de 25 segundos para el modo flotante; al terminar, el vídeo se oculta.
- **Tarjetas imprimibles (`/cards`)**: selección de pictogramas y generación de un PDF listo para imprimir (jsPDF), con cuadrícula de 1, 2, 4, 6 o 9 tarjetas por página.
- **Administración (`/admin`)**: panel protegido con inicio de sesión de Clerk. Resumen en `/admin`, catálogo en `/admin/pictogramas` y alta/edición en `/admin/pictogramas/nuevo` y `/admin/pictogramas/[id]`. Subida de vídeos e imágenes a Vercel Blob.
- **Inicio (`/`)**: portada con accesos a las tarjetas y a la realidad aumentada.

## Stack

- [Next.js 16](https://nextjs.org) (App Router, Turbopack) y React 19
- TypeScript y Tailwind CSS 4
- [MindAR](https://hiukim.github.io/mind-ar-js-doc/) y A-Frame para el reconocimiento de imágenes en RA
- [jsPDF](https://github.com/parallax/jsPDF) para la generación de PDF
- [Clerk](https://clerk.com) para la autenticación
- [Neon](https://neon.com) (Postgres) para el catálogo de pictogramas
- [Vercel Blob](https://vercel.com/docs/vercel-blob) para los vídeos e imágenes subidos desde el panel

## Estructura

```
src/
├── proxy.ts                  # Protege /admin y /api/admin con Clerk (convención proxy de Next 16)
├── lib/
│   ├── db.ts                 # Cliente SQL de Neon
│   ├── pictograms.ts         # Repositorio CRUD y validación de pictogramas
│   └── admin-guard.ts        # Comprueba la sesión en las rutas de API del panel
└── app/
    ├── layout.tsx            # Layout raíz con ClerkProvider
    ├── page.tsx              # Portada
    ├── api/
    │   ├── pictograms/       # GET público: pictogramas activos y compilados (RA y tarjetas)
    │   └── admin/
    │       ├── pictograms/   # GET, POST y [id] PATCH/DELETE del panel
    │       ├── ar-build/     # POST: guarda la compilación y reasigna target_index
    │       └── upload/       # Tokens de subida directa a Vercel Blob
    ├── api/ar-build/         # GET público: URL vigente de targets.mind
    ├── ar/                   # Realidad aumentada
    │   ├── config.ts         # Duración del modo flotante
    │   ├── types.ts          # Tipo ARTarget
    │   ├── page.tsx          # Escena AR, temporizador y control de vídeos
    │   ├── ar.css            # Estilos de la galería y del modo 2D
    │   ├── aframe.d.ts       # Declaraciones de tipos para elementos A-Frame
    │   ├── components/       # ARScene, ARGallery, ARCountdownTimer
    │   └── hooks/            # useARScripts (carga de A-Frame y MindAR)
    ├── cards/                # Generador de tarjetas PDF
    │   ├── page.tsx
    │   ├── components/       # CardSelectorGrid, GridSizeSelector, PDFDownloader
    │   └── utils/pdf.ts      # Generación del PDF con jsPDF
    ├── admin/                # Panel de administración (requiere sesión)
    │   ├── layout.tsx        # Comprobación de sesión y navegación
    │   ├── page.tsx          # /admin: resumen y pendientes de compilar
    │   ├── ra/               # /admin/ra: compilación de targets.mind
    │   ├── pictogramas/      # /admin/pictogramas: listado
    │   │   ├── nuevo/        # /admin/pictogramas/nuevo: alta
    │   │   └── [id]/         # /admin/pictogramas/[id]: edición
    │   ├── components/       # AdminNav, PictogramList, PictogramForm, StatusBadge
    │   └── lib/              # api.ts (subida a Blob) y compile.ts (compilador MindAR en el navegador)
    └── sign-in/              # Página de inicio de sesión de Clerk

migrations/
├── 001_pictograms.sql        # Esquema de la tabla pictograms
├── 002_ar_build.sql          # Registro de la última compilación de targets.mind
└── 003_pictogram_category.sql # Categoría de cada pictograma

scripts/
└── seed-pictograms.mjs       # Aplica la migración y carga el catálogo inicial

public/
├── ar/                       # Vídeos (.mp4), targets.mind y librerías A-Frame/MindAR
└── img/                      # Imágenes de cada pictograma (para las tarjetas)
```

## Requisitos

- Node.js 20 o superior
- Una aplicación en Clerk (para el inicio de sesión)
- Una base de datos Postgres en Neon
- Un Blob store público de Vercel (para los archivos subidos)

## Puesta en marcha

```bash
pnpm install
pnpm dev
```

Abre [http://localhost:3000](http://localhost:3000). Para probar la realidad aumentada necesitas permitir el acceso a la cámara; en local, `localhost` lo permite.

### Variables de entorno

Crea `.env.local` en la raíz del proyecto:

```
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
DATABASE_URL=postgresql://...
BLOB_READ_WRITE_TOKEN=vercel_blob_rw_...
```

- Las claves de Clerk están en el dashboard de Clerk, en **API Keys**.
- `DATABASE_URL` es la cadena de conexión de Neon (la integración de Neon en Vercel la añade automáticamente).
- `BLOB_READ_WRITE_TOKEN` lo genera el Blob store de Vercel al conectarlo al proyecto.

Ninguna de estas claves debe subirse a git ni exponerse en el navegador.

### Base de datos inicial

Con `DATABASE_URL` configurada, aplica la migración y carga el catálogo inicial (una sola vez; el script es idempotente):

```bash
node --env-file=.env.local scripts/seed-pictograms.mjs
```

## Gestión de pictogramas

Los pictogramas se guardan en la tabla `pictograms` de Neon y se gestionan desde **`/admin`**:

- **Alta:** identificador (minúsculas, números y guiones), etiqueta, orden y los archivos de vídeo e imagen. Los archivos se suben directamente a Vercel Blob.
- **Edición:** etiqueta, orden y, si quieres, reemplazar vídeo o imagen. El identificador no se puede cambiar.
- **Activar/desactivar:** un pictograma inactivo deja de aparecer en la RA y en las tarjetas, sin perder sus datos.
- **Baja:** elimina el registro. Los archivos subidos no se borran de Blob.

| Campo          | Significado                                                                                             |
| -------------- | ------------------------------------------------------------------------------------------------------- |
| `id`           | Identificador único; se usa como nombre del elemento de vídeo en la RA.                                 |
| `label`        | Texto visible en la galería y en las tarjetas.                                                          |
| `video_url`    | Vídeo que se reproduce al reconocer la tarjeta.                                                         |
| `image_url`    | Imagen de la tarjeta para el PDF.                                                                       |
| `target_index` | Posición de la imagen dentro de `public/ar/targets.mind`. Es `NULL` hasta que el pictograma se compila. |
| `category`     | Categoría (`calma`, `cuerpo`, `higiene` o `social`). Agrupa las tarjetas y define su color.   |
| `sort_order`   | Orden en la galería.                                                                                    |
| `active`       | Si el pictograma se muestra en la RA y en las tarjetas.                                                 |

En el panel, los pictogramas sin `target_index` aparecen como **«Pendiente de compilar»**.

> **Importante:** `targets.mind` es el archivo compilado de reconocimiento de MindAR. La imagen de un pictograma nuevo no se reconoce en la RA hasta que se recompila `targets.mind` con esa imagen y se asigna su `target_index`. El índice debe coincidir con la posición en el archivo; si no coincide, la RA mostrará el vídeo equivocado. Esa compilación se hace desde **`/admin/ra`** (botón «Compilar realidad aumentada»): el navegador compila las imágenes en orden de galería, sube el `targets.mind` a Vercel Blob y guarda los índices en la base de datos en una sola transacción. La RA lee la URL vigente desde `/api/ar-build`; si nunca se ha compilado, usa `public/ar/targets.mind`.

## Autenticación

- Clerk protege las rutas `/admin` y `/api/admin` a través de `src/proxy.ts`. La galería AR y las tarjetas son públicas.
- `src/app/admin/layout.tsx` vuelve a comprobar la sesión en el servidor.
- El registro público está desactivado en Clerk (**solo por invitación**): solo entran los usuarios que invites desde el dashboard.


# CAA + RA

Aplicación web para la **Comunicación Aumentativa y Alternativa (CAA)** con **Realidad Aumentada (RA)**. Permite preparar tarjetas de pictogramas imprimibles y, al enfocarlas con la cámara, ver vídeos explicativos de cada acción.

## Funcionalidades

- **Realidad aumentada (`/ar`)**: la cámara reconoce las tarjetas impresas (MindAR) y muestra sobre ellas un vídeo explicativo de la acción. Incluye:
  - Galería deslizante de pictogramas para reproducir cualquier vídeo manualmente, en modo 2D flotante.
  - Cuenta regresiva de 25 segundos para el modo flotante; al terminar, el vídeo se oculta.
- **Tarjetas imprimibles (`/cards`)**: selección de pictogramas y generación de un PDF listo para imprimir (jsPDF), con cuadrícula de 1, 2, 4, 6 o 9 tarjetas por página.
- **Administración (`/admin`)**: panel protegido con inicio de sesión de Clerk. Por ahora solo comprueba la sesión; el CRUD de pictogramas está en desarrollo.
- **Inicio (`/`)**: portada con accesos a las tarjetas y a la realidad aumentada.

## Stack

- [Next.js 16](https://nextjs.org) (App Router, Turbopack) y React 19
- TypeScript y Tailwind CSS 4
- [MindAR](https://hiukim.github.io/mind-ar-js-doc/) y A-Frame para el reconocimiento de imágenes en RA
- [jsPDF](https://github.com/parallax/jsPDF) para la generación de PDF
- [Clerk](https://clerk.com) para la autenticación

## Estructura

```
src/
├── proxy.ts                  # Protege /admin y /api/admin con Clerk (convención proxy de Next 16)
└── app/
    ├── layout.tsx            # Layout raíz con ClerkProvider
    ├── page.tsx              # Portada
    ├── ar/                   # Realidad aumentada
    │   ├── config.ts         # Catálogo de pictogramas (AR_TARGETS) y duración del modo flotante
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
    └── sign-in/              # Página de inicio de sesión de Clerk

public/
├── ar/                       # Vídeos (.mp4), targets.mind y librerías A-Frame/MindAR
└── img/                      # Imágenes de cada pictograma (para las tarjetas)
```

## Requisitos

- Node.js 20 o superior
- Una aplicación en Clerk (para el inicio de sesión)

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
```

Las claves están en el dashboard de Clerk, en **API Keys**. La clave secreta nunca debe subirse a git ni exponerse en el navegador.

## Gestión de pictogramas

Cada pictograma tiene un objeto en `src/app/ar/config.ts`:

```ts
{ index: 0, id: 'video-0', videoSrc: '/ar/gritar.mp4', imageSrc: '/img/gritar.png', label: 'No gritar' }
```

| Campo      | Significado                                                                                    |
| ---------- | ---------------------------------------------------------------------------------------------- |
| `index`    | Posición de la imagen dentro de `public/ar/targets.mind`. **Debe coincidir con ese orden.**     |
| `id`       | Identificador único del `<video>` en el DOM.                                                    |
| `videoSrc` | Vídeo que se reproduce al reconocer la tarjeta (`public/ar/`).                                  |
| `imageSrc` | Imagen de la tarjeta para el PDF (`public/img/`).                                              |
| `label`    | Texto visible en la galería y en las tarjetas.                                                  |

> **Importante:** `targets.mind` es el archivo compilado de reconocimiento de MindAR. Añadir o quitar una imagen en `AR_TARGETS` no basta: hay que recompilar `targets.mind` con las imágenes en el mismo orden que los `index`. Si los índices no coinciden, la RA mostrará el vídeo equivocado.

## Autenticación

- Clerk protege las rutas `/admin` y `/api/admin` a través de `src/proxy.ts`. La galería AR y las tarjetas son públicas.
- `src/app/admin/layout.tsx` vuelve a comprobar la sesión en el servidor.
- El registro público está desactivado en Clerk (**solo por invitación**): solo entran los usuarios que invites desde el dashboard.

Pendiente: la comprobación de sesión no verifica que el usuario sea administrador. Antes de guardar datos desde el panel se añadirá una lista de administradores (`ADMIN_EMAILS`) comprobada en el servidor.

## Notas

- Los vídeos de `public/ar/` se cargan con `preload="none"`, así que el primer uso de cada acción puede tardar un poco.
- `pnpm lint` reporta errores pendientes en código ya existente, sobre todo usos de `any` en `src/app/ar/` y `src/app/cards/`. No afectan al funcionamiento, pero conviene corregirlos.

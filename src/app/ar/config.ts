import { ARTarget } from './types'

// targetIndex corresponde al orden de las imágenes de targets.mind
export const AR_TARGETS: ARTarget[] = [
  { index: 0, id: 'video-0', videoSrc: '/ar/gritar.mp4', imageSrc: '/img/gritar.png', label: 'No gritar' },
  { index: 1, id: 'video-1', videoSrc: '/ar/sentarse.mp4', imageSrc: '/img/sentarse.jpeg', label: 'Sentarse' },
  { index: 2, id: 'video-2', videoSrc: '/ar/golpear.mp4', imageSrc: '/img/golpear.png', label: 'No golpear' },
  { index: 3, id: 'video-3', videoSrc: '/ar/empujar.mp4', imageSrc: '/img/empujar.png', label: 'No empujar' },
  { index: 4, id: 'video-4', videoSrc: '/ar/cry.mp4', imageSrc: '/img/cry.png', label: 'No llorar' },
  { index: 5, id: 'video-5', videoSrc: '/ar/mano.mp4', imageSrc: '/img/mano.jpg', label: 'Levantar la mano' },
  { index: 6, id: 'video-6', videoSrc: '/ar/aplauso.mp4', imageSrc: '/img/aplauso.png', label: 'Aplausos' },
  { index: 7, id: 'video-7', videoSrc: '/ar/silencio.mp4', imageSrc: '/img/silencio.png', label: 'Silencio' },
  { index: 8, id: 'video-8', videoSrc: '/ar/manos.mp4', imageSrc: '/img/manos.jpg', label: 'Lavarse las manos' },
  { index: 9, id: 'video-9', videoSrc: '/ar/dientes.mp4', imageSrc: '/img/dientes.jpg', label: 'Lavarse los dientes' },
  { index: 10, id: 'video-10', videoSrc: '/ar/compartir.mp4', imageSrc: '/img/compartir.jpg', label: 'Compartir' },
  { index: 11, id: 'video-11', videoSrc: '/ar/ayudar.mp4', imageSrc: '/img/ayudar.jpg', label: 'Ayudar' },
]

// Duración en milisegundos del video en modo 2D flotante cuando se pierde el foco
export const OVERLAY_DURATION_MS = 25_000

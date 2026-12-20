export interface ARTarget {
  index: number
  id: string
  videoSrc: string
  imageSrc: string
  label: string
  category?: string | null
}

declare global {
  interface Window {
    startARCountdown?: (durationMs: number, onFinish: () => void) => void
    stopARCountdown?: () => void
    __arCountdownInterval?: any
    __arActiveVideo?: HTMLVideoElement | null
    __arStopTimer?: any
  }
}

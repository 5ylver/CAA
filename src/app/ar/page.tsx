'use client'

import { useEffect, useState } from 'react'
import { preload } from 'react-dom'

import { ARCountdownTimer } from './components/ARCountdownTimer'
import { ARGallery } from './components/ARGallery'
import { ARScene } from './components/ARScene'

import { OVERLAY_DURATION_MS } from './config'
import { useARScripts } from './hooks/useARScripts'
import { ARTarget } from './types'

import './ar.css'

// Proporción alto/ancho de una imagen (1 si no se puede leer)
function imageAspect(src: string): Promise<number> {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () =>
      resolve(img.naturalWidth ? img.naturalHeight / img.naturalWidth : 1)
    img.onerror = () => resolve(1)
    img.src = src
  })
}

export default function ARPage() {
  // Descarga anticipada de los bundles. El hook los carga después y el navegador reutiliza la descarga.
  preload('/ar/js/aframe.min.js', { as: 'script', crossOrigin: 'anonymous' })
  preload('/ar/js/mindar-image-aframe.prod.js', {
    as: 'script',
    crossOrigin: 'anonymous',
  })

  const isReady = useARScripts()
  const [galleryOpen, setGalleryOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [targets, setTargets] = useState<ARTarget[]>([])
  const [targetsSrc, setTargetsSrc] = useState('/ar/targets.mind')
  const [aspects, setAspects] = useState<Record<string, number>>({})
  const [targetsLoaded, setTargetsLoaded] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Catálogo y archivo de reconocimiento desde la API
  useEffect(() => {
    let cancelled = false
    Promise.all([
      fetch('/api/pictograms').then((res) =>
        res.ok ? res.json() : Promise.reject(new Error(res.statusText)),
      ),
      fetch('/api/ar-build').then((res) =>
        res.ok ? res.json() : Promise.reject(new Error(res.statusText)),
      ),
    ])
      .then(async ([catalog, build]: [ARTarget[], { targetsSrc: string }]) => {
        if (cancelled) return
        // Proporción de cada imagen: el vídeo tendrá el mismo tamaño que la tarjeta
        const entries = await Promise.all(
          catalog.map(
            async (t) => [t.id, await imageAspect(t.imageSrc)] as const,
          ),
        )
        if (cancelled) return
        setTargets(catalog)
        setTargetsSrc(build.targetsSrc)
        setAspects(Object.fromEntries(entries))
      })
      .catch((err) =>
        console.error('No se pudo cargar la configuración de RA', err),
      )
      .finally(() => {
        if (!cancelled) setTargetsLoaded(true)
      })
    return () => {
      cancelled = true
    }
  }, [])

  // Registrar temporizador de regresiva
  useEffect(() => {
    if (!mounted) return

    const startARCountdown = (durationMs: number, onFinish: () => void) => {
      const timerEl = document.getElementById('ar-countdown-timer')
      if (!timerEl) return

      if (window.__arCountdownInterval) {
        clearInterval(window.__arCountdownInterval)
      }

      let timeLeftMs = durationMs
      timerEl.style.display = 'flex'
      timerEl.innerText = `⏱️ ${Math.ceil(timeLeftMs / 1000)}s`

      const interval = setInterval(() => {
        timeLeftMs -= 1000
        if (timeLeftMs <= 0) {
          clearInterval(interval)
          window.__arCountdownInterval = null
          timerEl.style.display = 'none'
          onFinish()
        } else {
          timerEl.innerText = `⏱️ ${Math.ceil(timeLeftMs / 1000)}s`
        }
      }, 1000)

      window.__arCountdownInterval = interval
    }

    const stopARCountdown = () => {
      const timerEl = document.getElementById('ar-countdown-timer')
      if (timerEl) {
        timerEl.style.display = 'none'
      }
      if (window.__arCountdownInterval) {
        clearInterval(window.__arCountdownInterval)
        window.__arCountdownInterval = null
      }
    }

    window.startARCountdown = startARCountdown
    window.stopARCountdown = stopARCountdown

    return () => {
      stopARCountdown()
      delete window.startARCountdown
      delete window.stopARCountdown
    }
  }, [mounted])

  // Reproduce un video (modo 2D overlay)
  const playVideoManually = (target: ARTarget) => {
    const video = document.getElementById(target.id) as HTMLVideoElement
    if (!video) return

    // Cancela la cuenta regresiva si está activa
    if (window.stopARCountdown) {
      window.stopARCountdown()
    }

    // Oculta cualquier video activo anterior
    document.querySelectorAll('.ar-overlay-active').forEach((el: any) => {
      el.classList.remove('ar-overlay-active')
      el.classList.add('ar-video-hidden')
      ;(el as HTMLVideoElement).pause()
    })

    // Muestra este video como overlay 2D
    video.currentTime = 0
    video.classList.remove('ar-video-hidden')
    video.classList.add('ar-overlay-active')
    video
      .play()
      .catch((e) => console.warn('Autoplay bloqueado desde galería', e))
    window.__arActiveVideo = video

    // Inicia cuenta regresiva
    if (window.startARCountdown) {
      window.startARCountdown(OVERLAY_DURATION_MS, () => {
        video.classList.remove('ar-overlay-active')
        video.classList.add('ar-video-hidden')
        video.pause()
        video.currentTime = 0
        window.__arActiveVideo = null
      })
    }

    // Cerrar la galería al reproducir
    setGalleryOpen(false)
  }

  if (!mounted) {
    return null
  }

  return (
    <div className="ar-root">
      {/* Contenedor de videos fuera de a-scene para manipulación 2D */}
      <div id="ar-videos-container">
        {targets.map((target) => (
          <video
            key={target.id}
            id={target.id}
            src={target.videoSrc}
            poster={target.imageSrc}
            preload="none"
            playsInline
            webkit-playsinline="true"
            loop
            crossOrigin="anonymous"
            className="ar-video-hidden"
          />
        ))}
      </div>

      <nav className="ar-nav" aria-label="Navegación">
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" className="ar-nav-link">
          ← Inicio
        </a>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/cards" className="ar-nav-link">
          Tarjetas
        </a>
      </nav>

      {/* Contador de cuenta regresiva */}
      <ARCountdownTimer />

      {/* Galería deslizante de pictogramas */}
      <ARGallery
        targets={targets}
        galleryOpen={galleryOpen}
        setGalleryOpen={setGalleryOpen}
        playVideoManually={playVideoManually}
      />

      {!isReady && (
        <div className="ar-loading">Cargando cámara y entorno AR...</div>
      )}

      {/* Escena 3D de RA */}
      {isReady && targetsLoaded && (
        <ARScene targets={targets} targetsSrc={targetsSrc} aspects={aspects} />
      )}
    </div>
  )
}

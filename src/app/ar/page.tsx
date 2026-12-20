'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'

import { ARCountdownTimer } from './components/ARCountdownTimer'
import { ARGallery } from './components/ARGallery'
import { ARScene } from './components/ARScene'

import { OVERLAY_DURATION_MS } from './config'
import { useARScripts } from './hooks/useARScripts'
import { ARTarget } from './types'

import './ar.css'

export default function ARPage() {
  const isReady = useARScripts()
  const [galleryOpen, setGalleryOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [targets, setTargets] = useState<ARTarget[]>([])
  const [targetsSrc, setTargetsSrc] = useState('/ar/targets.mind')
  const [targetsLoaded, setTargetsLoaded] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Catálogo y archivo de reconocimiento desde la API
  useEffect(() => {
    let cancelled = false
    Promise.all([
      fetch('/api/pictograms').then((res) => (res.ok ? res.json() : Promise.reject(new Error(res.statusText)))),
      fetch('/api/ar-build').then((res) => (res.ok ? res.json() : Promise.reject(new Error(res.statusText)))),
    ])
      .then(([catalog, build]: [ARTarget[], { targetsSrc: string }]) => {
        if (cancelled) return
        setTargets(catalog)
        setTargetsSrc(build.targetsSrc)
      })
      .catch((err) => console.error('No se pudo cargar la configuración de RA', err))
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
        ; (el as HTMLVideoElement).pause()
    })

    // Muestra este video como overlay 2D
    video.currentTime = 0
    video.classList.remove('ar-video-hidden')
    video.classList.add('ar-overlay-active')
    video.play().catch(e => console.warn('Autoplay bloqueado desde galería', e))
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
    <>
      {/* Contenedor de videos fuera de a-scene para manipulación 2D */}
      <div id="ar-videos-container">
        {targets.map((target) => (
          <video
            key={target.id}
            id={target.id}
            src={target.videoSrc}
            preload="none"
            playsInline
            webkit-playsinline="true"
            loop
            crossOrigin="anonymous"
            className="ar-video-hidden"
          />
        ))}
      </div>

      <div
        style={{
          position: 'fixed',
          top: '1rem',
          left: '1rem',
          zIndex: 9999,
          display: 'flex',
          gap: '0.5rem',
        }}
      >
        <Link
          href="/"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            background: 'rgba(0,0,0,0.55)',
            color: '#fff',
            padding: '0.45rem 0.9rem',
            borderRadius: '2rem',
            fontSize: '0.9rem',
            fontWeight: 600,
            textDecoration: 'none',
            backdropFilter: 'blur(6px)',
            border: '1px solid rgba(255,255,255,0.18)',
          }}
        >
          ← Inicio
        </Link>
        <Link
          href="/cards"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            background: 'rgba(0,0,0,0.55)',
            color: '#fff',
            padding: '0.45rem 0.9rem',
            borderRadius: '2rem',
            fontSize: '0.9rem',
            fontWeight: 600,
            textDecoration: 'none',
            backdropFilter: 'blur(6px)',
            border: '1px solid rgba(255,255,255,0.18)',
          }}
        >
          🖨️ Tarjetas
        </Link>
      </div>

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
        <div
          style={{
            display: 'flex',
            height: '100vh',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#000',
            color: '#fff',
          }}
        >
          Cargando cámara y entorno AR...
        </div>
      )}

      {/* Escena 3D de RA */}
      {isReady && targetsLoaded && <ARScene targets={targets} targetsSrc={targetsSrc} />}
    </>
  )
}

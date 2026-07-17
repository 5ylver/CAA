'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'

// Configuración de los videos y etiquetas correspondientes a cada target (del 0 al 9)
// targetIndex corresponde al orden de las imágenes en tu archivo targets.mind
// label: El texto de la acción que se mostrará en la galería inferior (ej: 'Comer', 'Jugar')
const AR_TARGETS = [
  { index: 0, id: 'video-0', videoSrc: '/ar/video77.mp4', label: 'No gritar' },
  { index: 1, id: 'video-1', videoSrc: '/ar/salida2.mp4', label: 'Sentarse' },
  { index: 2, id: 'video-2', videoSrc: '/ar/aa.mp4', label: 'No golpear' },
  { index: 3, id: 'video-3', videoSrc: '/ar/bb.mp4', label: 'No empujar' },
  { index: 4, id: 'video-4', videoSrc: '/ar/cry.mp4', label: 'No llorar' },
  { index: 5, id: 'video-5', videoSrc: '/ar/mano.mp4', label: 'Levantar la mano' },
  { index: 6, id: 'video-6', videoSrc: '/ar/aplauso.mp4', label: 'Aplausos' },
  { index: 7, id: 'video-7', videoSrc: '/ar/silencio.mp4', label: 'Silencio' },
]

// Duración en milisegundos del video en modo 2D flotante cuando se pierde el foco
const OVERLAY_DURATION_MS = 25_000

export default function ARPage() {
  const [mounted, setMounted] = useState(false)
  const [isReady, setIsReady] = useState(false)
  const [galleryOpen, setGalleryOpen] = useState(false)
  const galleryRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setMounted(true)

    // Guardar las clases y estilos originales del body para no romper otras páginas
    const originalBodyClass = document.body.className
    const originalOverflow = document.body.style.overflow
    const originalMargin = document.body.style.margin
    const originalPadding = document.body.style.padding
    const originalDisplay = document.body.style.display

    // Limpiar clases de Tailwind del layout que fuerzan flex/margins/paddings
    document.body.className = ''
    document.body.style.overflow = 'hidden'
    document.body.style.margin = '0'
    document.body.style.padding = '0'
    document.body.style.display = 'block'

    return () => {
      // Restaurar al salir
      document.body.className = originalBodyClass
      document.body.style.overflow = originalOverflow
      document.body.style.margin = originalMargin
      document.body.style.padding = originalPadding
      document.body.style.display = originalDisplay
    }
  }, [])

  // Registrar las funciones globales del temporizador de cuenta regresiva en el cliente
  useEffect(() => {
    if (!mounted) return

    const startARCountdown = (durationMs: number, onFinish: () => void) => {
      const timerEl = document.getElementById('ar-countdown-timer')
      if (!timerEl) return

      if ((window as any).__arCountdownInterval) {
        clearInterval((window as any).__arCountdownInterval)
      }

      let timeLeftMs = durationMs
      timerEl.style.display = 'flex'
      timerEl.innerText = `⏱️ ${Math.ceil(timeLeftMs / 1000)}s`

      const interval = setInterval(() => {
        timeLeftMs -= 1000
        if (timeLeftMs <= 0) {
          clearInterval(interval)
          ;(window as any).__arCountdownInterval = null
          timerEl.style.display = 'none'
          onFinish()
        } else {
          timerEl.innerText = `⏱️ ${Math.ceil(timeLeftMs / 1000)}s`
        }
      }, 1000)

      ;(window as any).__arCountdownInterval = interval
    }

    const stopARCountdown = () => {
      const timerEl = document.getElementById('ar-countdown-timer')
      if (timerEl) {
        timerEl.style.display = 'none'
      }
      if ((window as any).__arCountdownInterval) {
        clearInterval((window as any).__arCountdownInterval)
        ;(window as any).__arCountdownInterval = null
      }
    }

    ;(window as any).startARCountdown = startARCountdown
    ;(window as any).stopARCountdown = stopARCountdown

    return () => {
      stopARCountdown()
      delete (window as any).startARCountdown
      delete (window as any).stopARCountdown
    }
  }, [mounted])

  useEffect(() => {
    if (!mounted) return

    const loadScripts = async () => {
      const loadScript = (src: string) => {
        return new Promise((resolve, reject) => {
          if (document.querySelector(`script[src="${src}"]`)) {
            resolve(true)
            return
          }
          const script = document.createElement('script')
          script.src = src
          script.async = false
          script.crossOrigin = 'anonymous'
          script.onload = resolve
          script.onerror = reject
          document.head.appendChild(script)
        })
      }

      try {
        await loadScript('/ar/js/aframe.min.js')
        await loadScript('/ar/js/mindar-image-aframe.prod.js')

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const AFRAME = (window as any).AFRAME

        if (
          AFRAME &&
          !AFRAME.components['smooth-track']
        ) {
          // --- Componente de suavizado ---
          AFRAME.registerComponent('smooth-track', {
            schema: {
              factor: { type: 'number', default: 0.15 },
            },
            init: function () {
              // eslint-disable-next-line @typescript-eslint/no-this-alias
              const self = this as any
              const pos = self.el.object3D.position
              const quat = self.el.object3D.quaternion
              self._prevPos = { x: pos.x, y: pos.y, z: pos.z }
              self._prevQuat = { x: quat.x, y: quat.y, z: quat.z, w: quat.w }
              self._initialized = false
            },
            tick: function () {
              // eslint-disable-next-line @typescript-eslint/no-this-alias
              const self = this as any
              const factor = self.data.factor
              const pos = self.el.object3D.position
              const quat = self.el.object3D.quaternion
              const prev = self._prevPos
              const prevQ = self._prevQuat

              if (!self._initialized) {
                prev.x = pos.x
                prev.y = pos.y
                prev.z = pos.z
                prevQ.x = quat.x
                prevQ.y = quat.y
                prevQ.z = quat.z
                prevQ.w = quat.w
                self._initialized = true
                return
              }

              const lx = prev.x + (pos.x - prev.x) * factor
              const ly = prev.y + (pos.y - prev.y) * factor
              const lz = prev.z + (pos.z - prev.z) * factor
              prev.x = lx
              prev.y = ly
              prev.z = lz
              pos.set(lx, ly, lz)

              const targetQ = { x: quat.x, y: quat.y, z: quat.z, w: quat.w }
              quat.set(prevQ.x, prevQ.y, prevQ.z, prevQ.w)
              quat.slerp(targetQ, factor)
              prevQ.x = quat.x
              prevQ.y = quat.y
              prevQ.z = quat.z
              prevQ.w = quat.w
            },
          })

          // --- Componente para Control de Video Dinámico ---
          // El video continúa OVERLAY_DURATION_MS ms tras perder el target flotando en pantalla.
          // Si antes de ese tiempo se detecta otro pictograma, el timer se cancela y se cambia de video.
          AFRAME.registerComponent('play-on-target', {
            init: function () {
              // eslint-disable-next-line @typescript-eslint/no-this-alias
              const self = this as any

              // Busca el video vinculado a través del hijo a-video
              const getVideo = () => {
                const aVideo = self.el.querySelector('a-video')
                if (!aVideo) return null
                const srcSelector = aVideo.getAttribute('src')
                return document.querySelector(srcSelector) as HTMLVideoElement
              }

              self.el.addEventListener('targetFound', () => {
                // 1. Cancela cualquier temporizador de cuenta regresiva
                if ((window as any).stopARCountdown) {
                  ;(window as any).stopARCountdown()
                }

                // 2. Ocultar todos los videos flotantes activos
                document.querySelectorAll('.ar-overlay-active').forEach((el: any) => {
                  el.classList.remove('ar-overlay-active')
                  el.classList.add('ar-video-hidden')
                })

                // 3. Pausa el video anterior en 3D si es diferente
                const prevVideo = (window as any).__arActiveVideo as HTMLVideoElement
                const currentVideo = getVideo()
                if (prevVideo && prevVideo !== currentVideo) {
                  prevVideo.pause()
                  prevVideo.currentTime = 0
                }

                // 4. Mostrar cargador 3D (spinner y fondo) y ocultar video
                const spinner = self.el.querySelector('a-ring')
                const loadingBg = self.el.querySelector('a-plane')
                const aVideo = self.el.querySelector('a-video')

                if (spinner) spinner.setAttribute('visible', 'true')
                if (loadingBg) loadingBg.setAttribute('visible', 'true')
                if (aVideo) aVideo.setAttribute('visible', 'false')

                // 5. Reproduce el video actual
                if (currentVideo) {
                  ;(window as any).__arActiveVideo = currentVideo
                  currentVideo.classList.remove('ar-overlay-active')
                  currentVideo.classList.add('ar-video-hidden')

                  // Evento para quitar cargador cuando empiece la reproducción real del video
                  const hideLoader = () => {
                    if (spinner) spinner.setAttribute('visible', 'false')
                    if (loadingBg) loadingBg.setAttribute('visible', 'false')
                    if (aVideo) aVideo.setAttribute('visible', 'true')
                    currentVideo.removeEventListener('playing', hideLoader)
                    currentVideo.removeEventListener('timeupdate', checkTime)
                  }

                  const checkTime = () => {
                    if (currentVideo.currentTime > 0) {
                      hideLoader()
                    }
                  }

                  self._hideLoader = hideLoader
                  self._checkTime = checkTime

                  currentVideo.addEventListener('playing', hideLoader)
                  currentVideo.addEventListener('timeupdate', checkTime)

                  currentVideo.play().catch(e => console.warn('Autoplay bloqueado', e))
                }
              })

              self.el.addEventListener('targetLost', () => {
                const currentVideo = getVideo()
                if (!currentVideo) return

                // Limpiar eventos si sale de foco antes de cargar
                if (self._hideLoader && self._checkTime) {
                  currentVideo.removeEventListener('playing', self._hideLoader)
                  currentVideo.removeEventListener('timeupdate', self._checkTime)
                }

                const spinner = self.el.querySelector('a-ring')
                const loadingBg = self.el.querySelector('a-plane')
                if (spinner) spinner.setAttribute('visible', 'false')
                if (loadingBg) loadingBg.setAttribute('visible', 'false')

                // Solo actuamos si este era el video activo en 3D
                if ((window as any).__arActiveVideo === currentVideo) {
                  // Convertimos el mismo elemento de video en flotante 2D
                  currentVideo.classList.remove('ar-video-hidden')
                  currentVideo.classList.add('ar-overlay-active')

                  // Iniciar la cuenta regresiva de 25s
                  if ((window as any).startARCountdown) {
                    ;(window as any).startARCountdown(OVERLAY_DURATION_MS, () => {
                      currentVideo.classList.remove('ar-overlay-active')
                      currentVideo.classList.add('ar-video-hidden')
                      currentVideo.pause()
                      currentVideo.currentTime = 0
                      ;(window as any).__arActiveVideo = null
                    })
                  }
                }
              })
            }
          })
        }

        setTimeout(() => setIsReady(true), 100)
      } catch (err) {
        console.error('Error loading AR scripts', err)
      }
    }

    loadScripts()
  }, [mounted])

  // Reproduce un video manual desde la galería de pictogramas (modo 2D overlay)
  const playVideoManually = (target: typeof AR_TARGETS[0]) => {
    const video = document.getElementById(target.id) as HTMLVideoElement
    if (!video) return

    // Cancela la cuenta regresiva si está activa
    if ((window as any).stopARCountdown) {
      ;(window as any).stopARCountdown()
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
    video.play().catch(e => console.warn('Autoplay bloqueado desde galería', e))
    ;(window as any).__arActiveVideo = video

    // Inicia cuenta regresiva
    if ((window as any).startARCountdown) {
      ;(window as any).startARCountdown(OVERLAY_DURATION_MS, () => {
        video.classList.remove('ar-overlay-active')
        video.classList.add('ar-video-hidden')
        video.pause()
        video.currentTime = 0
        ;(window as any).__arActiveVideo = null
      })
    }

    // Cerrar la galería al reproducir
    setGalleryOpen(false)
  }

  // Funciones de desplazamiento del carrusel
  const scrollLeft = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: -180, behavior: 'smooth' })
    }
  }

  const scrollRight = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: 180, behavior: 'smooth' })
    }
  }

  if (!mounted) {
    return null
  }

  return (
    <>
      {/* Contenedor de videos HTML5 fuera de a-scene para manipulación 2D */}
      <div id="ar-videos-container">
        {AR_TARGETS.map((target) => (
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

      {/* Estilos globales */}
      <style>{`
        html, body {
          margin: 0 !important;
          padding: 0 !important;
          overflow: hidden !important;
          width: 100vw !important;
          height: 100vh !important;
          display: block !important;
        }
        .ar-video-hidden {
          display: none !important;
        }
        .ar-overlay-active {
          display: block !important;
          position: fixed !important;
          top: 50% !important;
          left: 50% !important;
          transform: translate(-50%, -50%) !important;
          width: 80% !important;
          max-width: 360px !important;
          aspect-ratio: 1/1 !important;
          background-color: #000 !important;
          border-radius: 24px !important;
          overflow: hidden !important;
          box-shadow: 0 20px 50px rgba(0,0,0,0.6) !important;
          z-index: 9998 !important;
          border: 6px solid #fff !important;
          object-fit: cover !important;
        }
        .mindar-ui-overlay,
        video:not(.ar-overlay-active),
        canvas,
        .a-canvas {
          position: fixed !important;
          top: 0 !important;
          left: 0 !important;
          width: 100vw !important;
          height: 100vh !important;
          margin: 0 !important;
          padding: 0 !important;
          box-sizing: border-box !important;
        }

        /* ---- Galería de pictogramas ---- */
        .ar-gallery-panel {
          position: fixed;
          bottom: 0;
          left: 0;
          right: 0;
          z-index: 10000;
          display: flex;
          flex-direction: column;
          align-items: center;
          pointer-events: none;
        }

        /* Botón de apertura de galería */
        .ar-gallery-toggle {
          pointer-events: all;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 56px;
          height: 56px;
          border-radius: 50%;
          background: rgba(255,255,255,0.18);
          backdrop-filter: blur(10px);
          border: 2px solid rgba(255,255,255,0.4);
          box-shadow: 0 4px 20px rgba(0,0,0,0.5);
          margin-bottom: 12px;
          cursor: pointer;
          transition: transform 0.25s ease, background 0.25s ease;
          color: #fff;
          font-size: 22px;
          line-height: 1;
        }
        .ar-gallery-toggle:active {
          transform: scale(0.92);
        }
        .ar-gallery-toggle.open {
          transform: rotate(180deg);
          background: rgba(255,255,255,0.28);
        }

        /* Panel deslizable */
        .ar-gallery-shelf {
          pointer-events: all;
          width: 100%;
          background: rgba(10,10,10,0.82);
          backdrop-filter: blur(14px);
          border-top: 1px solid rgba(255,255,255,0.12);
          padding: 16px 0 20px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
          transform: translateY(100%);
          visibility: hidden;
          transition: transform 0.32s cubic-bezier(0.4,0,0.2,1), visibility 0.32s;
          will-change: transform;
        }
        .ar-gallery-shelf.open {
          transform: translateY(0);
          visibility: visible;
        }

        /* Fila de imágenes + flechas */
        .ar-gallery-container {
          position: relative;
          width: 100%;
          max-width: 600px;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0 54px;
          box-sizing: border-box;
        }

        /* Contenedor de desplazamiento */
        .ar-gallery-scroll {
          width: 100%;
          display: flex;
          gap: 12px;
          overflow-x: auto;
          scroll-behavior: smooth;
          scrollbar-width: none; /* Firefox */
          -ms-overflow-style: none; /* IE y Edge */
          padding: 8px 0;
        }
        .ar-gallery-scroll::-webkit-scrollbar {
          display: none; /* Chrome, Safari y Opera */
        }

        /* Botones de navegación (Flechas fijas a los extremos del panel) */
        .ar-gallery-arrow-left {
          position: absolute;
          left: 10px;
          z-index: 10;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: rgba(255,255,255,0.15);
          border: 1.5px solid rgba(255,255,255,0.3);
          color: #fff;
          font-size: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: background 0.2s, transform 0.1s;
          backdrop-filter: blur(6px);
        }
        .ar-gallery-arrow-right {
          position: absolute;
          right: 10px;
          z-index: 10;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: rgba(255,255,255,0.15);
          border: 1.5px solid rgba(255,255,255,0.3);
          color: #fff;
          font-size: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: background 0.2s, transform 0.1s;
          backdrop-filter: blur(6px);
        }
        .ar-gallery-arrow-left:active, .ar-gallery-arrow-right:active {
          transform: scale(0.92);
          background: rgba(255,255,255,0.3);
        }

        /* Tarjeta de cada pictograma (Texto) */
        .ar-gallery-card {
          flex-shrink: 0;
          min-width: 100px;
          padding: 14px 20px;
          border-radius: 20px;
          border: 2px solid rgba(255,255,255,0.25);
          background: rgba(255,255,255,0.15);
          color: #fff;
          font-size: 1.05rem;
          font-weight: bold;
          cursor: pointer;
          transition: transform 0.18s ease, border-color 0.18s ease, background 0.18s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          text-align: center;
          white-space: nowrap;
          box-shadow: 0 4px 10px rgba(0,0,0,0.3);
        }
        .ar-gallery-card:active {
          transform: scale(0.93);
          border-color: rgba(255,255,255,0.8);
          background: rgba(255,255,255,0.25);
        }
      `}</style>

      {/* Botón "Volver" */}
      <div
        style={{
          position: 'fixed',
          top: '1rem',
          left: '1rem',
          zIndex: 9999,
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
          ← Volver
        </Link>
      </div>

      {/* Contador de cuenta regresiva en top-right */}
      <div
        id="ar-countdown-timer"
        style={{
          position: 'fixed',
          top: '1rem',
          right: '1rem',
          zIndex: 9999,
          display: 'none',
          alignItems: 'center',
          gap: '0.4rem',
          background: 'rgba(0,0,0,0.55)',
          color: '#fff',
          padding: '0.45rem 0.9rem',
          borderRadius: '2rem',
          fontSize: '0.9rem',
          fontWeight: 600,
          fontFamily: 'monospace',
          backdropFilter: 'blur(6px)',
          border: '1px solid rgba(255,255,255,0.18)',
        }}
      >
        ⏱️ 25s
      </div>

      {/* ---- Galería de pictogramas ---- */}
      <div className="ar-gallery-panel" ref={galleryRef}>
        {/* Panel deslizable (se muestra por encima del botón) */}
        <div className={`ar-gallery-shelf${galleryOpen ? ' open' : ''}`}>
          <div className="ar-gallery-container">
            {/* Flecha izquierda */}
            <button
              className="ar-gallery-arrow-left"
              onClick={scrollLeft}
              aria-label="Desplazar a la izquierda"
            >
              ‹
            </button>

            {/* Contenedor de desplazamiento */}
            <div className="ar-gallery-scroll" ref={scrollRef}>
              {AR_TARGETS.map((target) => (
                <button
                  key={target.id}
                  className="ar-gallery-card"
                  onClick={() => playVideoManually(target)}
                  aria-label={`Reproducir acción ${target.label}`}
                >
                  {target.label}
                </button>
              ))}
            </div>

            {/* Flecha derecha */}
            <button
              className="ar-gallery-arrow-right"
              onClick={scrollRight}
              aria-label="Desplazar a la derecha"
            >
              ›
            </button>
          </div>
        </div>

        {/* Botón de apertura / cierre */}
        <button
          className={`ar-gallery-toggle${galleryOpen ? ' open' : ''}`}
          onClick={() => setGalleryOpen(o => !o)}
          aria-label={galleryOpen ? 'Cerrar galería' : 'Abrir galería de pictogramas'}
        >
          ▲
        </button>
      </div>

      {!isReady && (
        <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center', backgroundColor: '#000', color: '#fff' }}>
          Cargando cámara y entorno AR...
        </div>
      )}

      {isReady && (
        /* @ts-expect-error — A-Frame custom elements are not typed */
        <a-scene
          mindar-image={[
            'imageTargetSrc: /ar/targets.mind',
            'autoStart: true',
            'uiLoading: yes',
            'uiError: yes',
            'uiScanning: yes',
            'filterMinCF: 0.0001',
            'filterBeta: 0.01',
          ].join('; ')}
          color-space="sRGB"
          renderer="colorManagement: true, physicallyCorrectLights: true"
          vr-mode-ui="enabled: false"
          device-orientation-permission-ui="enabled: false"
          style={{ width: '100vw', height: '100vh' }}
        >
          {/* @ts-expect-error */}
          <a-assets>
            {/* A-assets vacío — los videos están fuera de la escena para manipulación 2D */}
            {/* @ts-expect-error */}
          </a-assets>

          {/* @ts-expect-error */}
          <a-camera position="0 0 0" look-controls="enabled: false" />

          {/* Renderizado dinámico de targets y videos asociados */}
          {AR_TARGETS.map((target) => (
            /* @ts-expect-error */
            <a-entity
              key={target.index}
              mindar-image-target={`targetIndex: ${target.index}`}
              smooth-track="factor: 0.15"
              play-on-target
            >
              {/* Plano de fondo translúcido que oculta el área negra mientras carga el video */}
              {/* @ts-expect-error */}
              <a-plane
                color="#000000"
                opacity="0.6"
                position="0 0 0"
                width="1"
                height="1"
                visible="false"
              />
              {/* Spinner de carga 3D */}
              {/* @ts-expect-error */}
              <a-ring
                color="#ffffff"
                radius-inner="0.08"
                radius-outer="0.12"
                position="0 0 0.01"
                visible="false"
                animation="property: rotation; to: 0 0 -360; loop: true; dur: 1000; easing: linear"
              />
              {/* @ts-expect-error */}
              <a-video
                src={`#${target.id}`}
                position="0 0 0"
                width="1"
                height="1"
                rotation="0 0 0"
                visible="false"
              />
              {/* @ts-expect-error */}
            </a-entity>
          ))}
          {/* @ts-expect-error */}
        </a-scene>
      )}
    </>
  )
}

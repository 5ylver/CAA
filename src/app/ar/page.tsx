'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

// Configuración de los videos correspondientes a cada pictograma (del 0 al 9)
// targetIndex corresponde al orden de las imágenes en tu archivo targets.mind
const AR_TARGETS = [
  { index: 0, id: 'video-0', videoSrc: '/ar/salida2.mp4' },
  { index: 1, id: 'video-1', videoSrc: '/ar/video77.mp4' },
  // { index: 2, id: 'video-2', videoSrc: '/ar/video2.mp4' },
  // { index: 3, id: 'video-3', videoSrc: '/ar/video3.mp4' },
  // { index: 4, id: 'video-4', videoSrc: '/ar/video4.mp4' },
  // { index: 5, id: 'video-5', videoSrc: '/ar/video5.mp4' },
  // { index: 6, id: 'video-6', videoSrc: '/ar/video6.mp4' },
  // { index: 7, id: 'video-7', videoSrc: '/ar/video7.mp4' },
  // { index: 8, id: 'video-8', videoSrc: '/ar/video8.mp4' },
  // { index: 9, id: 'video-9', videoSrc: '/ar/video9.mp4' },
]

export default function ARPage() {
  const [mounted, setMounted] = useState(false)
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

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
                const video = getVideo()
                if (video) {
                  video.currentTime = 0
                  video.play().catch(e => console.warn('Autoplay bloqueado', e))
                }
              })

              self.el.addEventListener('targetLost', () => {
                const video = getVideo()
                if (video) video.pause()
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

  if (!mounted) {
    return null
  }

  return (
    <>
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
            {AR_TARGETS.map((target) => (
              <video
                key={target.id}
                id={target.id}
                src={target.videoSrc}
                preload="none" // Evita descargar los 10 videos de golpe al cargar la página
                playsInline
                webkit-playsinline="true"
                loop
                crossOrigin="anonymous"
              />
            ))}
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
              {/* @ts-expect-error */}
              <a-video
                src={`#${target.id}`}
                position="0 0 0"
                width="1"
                height="1"
                rotation="0 0 0"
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

'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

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

        // Pequeño retardo para dar tiempo a A-Frame a registrar sus elementos custom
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
          mindar-image={`imageTargetSrc: /ar/targets.mind; autoStart: true; uiLoading: yes; uiError: yes; uiScanning: yes;`}
          color-space="sRGB"
          renderer="colorManagement: true, physicallyCorrectLights: true"
          vr-mode-ui="enabled: false"
          device-orientation-permission-ui="enabled: false"
          style={{ width: '100vw', height: '100vh' }}
        >
          {/* @ts-expect-error */}
          <a-assets>
            <video
              id="caa-video"
              src="/ar/video.mp4"
              autoPlay
              playsInline
              loop
              crossOrigin="anonymous"
            />
            {/* @ts-expect-error */}
          </a-assets>

          {/* @ts-expect-error */}
          <a-camera position="0 0 0" look-controls="enabled: false" />

          {/* @ts-expect-error */}
          <a-entity mindar-image-target="targetIndex: 0">
            {/* @ts-expect-error */}
            <a-video
              src="#caa-video"
              position="0 0 0"
              width="1"
              height="0.5625"
              rotation="0 0 0"
            />
            {/* @ts-expect-error */}
          </a-entity>
          {/* @ts-expect-error */}
        </a-scene>
      )}
    </>
  )
}

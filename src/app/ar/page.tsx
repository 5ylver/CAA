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

        // Registrar componente custom de suavizado de posición y rotación
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const AFRAME = (window as any).AFRAME

        if (
          AFRAME &&
          !AFRAME.components['smooth-track']
        ) {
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

              // Interpolación lineal de posición (lerp)
              const lx = prev.x + (pos.x - prev.x) * factor
              const ly = prev.y + (pos.y - prev.y) * factor
              const lz = prev.z + (pos.z - prev.z) * factor
              prev.x = lx
              prev.y = ly
              prev.z = lz
              pos.set(lx, ly, lz)

              // Interpolación esférica de rotación (slerp)
              const targetQ = { x: quat.x, y: quat.y, z: quat.z, w: quat.w }
              quat.set(prevQ.x, prevQ.y, prevQ.z, prevQ.w)
              quat.slerp(targetQ, factor)
              prevQ.x = quat.x
              prevQ.y = quat.y
              prevQ.z = quat.z
              prevQ.w = quat.w
            },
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

          {/*
            smooth-track: componente custom que suaviza posición (lerp) y rotación (slerp).
            filterMinCF + filterBeta: parámetros del filtro 1€ de MindAR para reducir jitter.
            width/height=1: el video ocupa exactamente los límites del target (MindAR normaliza el ancho a 1).
            Si tu pictograma no es cuadrado ajusta height (ej: 4:3 → height=0.75).
          */}
          {/* @ts-expect-error */}
          <a-entity mindar-image-target="targetIndex: 0" smooth-track="factor: 0.15">
            {/* @ts-expect-error */}
            <a-video
              src="#caa-video"
              position="0 0 0"
              width="1"
              height="1"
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

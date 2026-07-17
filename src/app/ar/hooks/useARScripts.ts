import { useEffect, useState } from 'react'
import { OVERLAY_DURATION_MS } from '../config'

/**
 * Hook para cargar secuencialmente las dependencias de AR (A-Frame y MindAR)
 * y preparar el ciclo de vida del elemento body (eliminación y restauración de estilos de Tailwind).
 * Además, registra los componentes personalizados de A-Frame: smooth-track y play-on-target.
 */
export function useARScripts() {
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    const originalBodyClass = document.body.className
    const originalOverflow = document.body.style.overflow
    const originalMargin = document.body.style.margin
    const originalPadding = document.body.style.padding
    const originalDisplay = document.body.style.display

    document.body.className = ''
    document.body.style.overflow = 'hidden'
    document.body.style.margin = '0'
    document.body.style.padding = '0'
    document.body.style.display = 'block'

    const loadScript = (src: string): Promise<boolean> => {
      return new Promise((resolve, reject) => {
        if (document.querySelector(`script[src="${src}"]`)) {
          resolve(true)
          return
        }
        const script = document.createElement('script')
        script.src = src
        script.async = false
        script.crossOrigin = 'anonymous'
        script.onload = () => resolve(true)
        script.onerror = reject
        document.head.appendChild(script)
      })
    }

    const initScripts = async () => {
      try {
        await loadScript('/ar/js/aframe.min.js')
        await loadScript('/ar/js/mindar-image-aframe.prod.js')

        const AFRAME = (window as any).AFRAME

        if (AFRAME && !AFRAME.components['smooth-track']) {
          AFRAME.registerComponent('smooth-track', {
            schema: {
              factor: { type: 'number', default: 0.15 },
            },
            init: function () {
              const self = this as any
              const pos = self.el.object3D.position
              const quat = self.el.object3D.quaternion
              self._prevPos = { x: pos.x, y: pos.y, z: pos.z }
              self._prevQuat = { x: quat.x, y: quat.y, z: quat.z, w: quat.w }
              self._initialized = false
            },
            tick: function () {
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

          AFRAME.registerComponent('play-on-target', {
            init: function () {
              const self = this as any

              const getVideo = () => {
                const aVideo = self.el.querySelector('a-video')
                if (!aVideo) return null
                const srcSelector = aVideo.getAttribute('src')
                return document.querySelector(srcSelector) as HTMLVideoElement
              }

              self.el.addEventListener('targetFound', () => {
                if (window.stopARCountdown) {
                  window.stopARCountdown()
                }

                document.querySelectorAll('.ar-overlay-active').forEach((el: any) => {
                  el.classList.remove('ar-overlay-active')
                  el.classList.add('ar-video-hidden')
                })

                const prevVideo = window.__arActiveVideo
                const currentVideo = getVideo()
                if (prevVideo && prevVideo !== currentVideo) {
                  prevVideo.pause()
                  prevVideo.currentTime = 0
                }

                const spinner = self.el.querySelector('a-ring')
                const loadingBg = self.el.querySelector('a-plane')
                const aVideo = self.el.querySelector('a-video')

                if (spinner) spinner.setAttribute('visible', 'true')
                if (loadingBg) loadingBg.setAttribute('visible', 'true')
                if (aVideo) aVideo.setAttribute('visible', 'false')

                if (currentVideo) {
                  window.__arActiveVideo = currentVideo
                  currentVideo.classList.remove('ar-overlay-active')
                  currentVideo.classList.add('ar-video-hidden')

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

                if (self._hideLoader && self._checkTime) {
                  currentVideo.removeEventListener('playing', self._hideLoader)
                  currentVideo.removeEventListener('timeupdate', self._checkTime)
                }

                const spinner = self.el.querySelector('a-ring')
                const loadingBg = self.el.querySelector('a-plane')
                if (spinner) spinner.setAttribute('visible', 'false')
                if (loadingBg) loadingBg.setAttribute('visible', 'false')

                if (window.__arActiveVideo === currentVideo) {
                  currentVideo.classList.remove('ar-video-hidden')
                  currentVideo.classList.add('ar-overlay-active')

                  if (window.startARCountdown) {
                    window.startARCountdown(OVERLAY_DURATION_MS, () => {
                      currentVideo.classList.remove('ar-overlay-active')
                      currentVideo.classList.add('ar-video-hidden')
                      currentVideo.pause()
                      currentVideo.currentTime = 0
                      window.__arActiveVideo = null
                    })
                  }
                }
              })
            }
          })
        }

        setTimeout(() => setIsReady(true), 100)
      } catch (err) {
        console.error('Error cargando dependencias de AR:', err)
      }
    }

    initScripts()

    return () => {
      document.body.className = originalBodyClass
      document.body.style.overflow = originalOverflow
      document.body.style.margin = originalMargin
      document.body.style.padding = originalPadding
      document.body.style.display = originalDisplay
    }
  }, [])

  return isReady
}

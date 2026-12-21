import { ARTarget } from '../types'

interface ARSceneProps {
  targets: ARTarget[]
  targetsSrc: string
  aspects: Record<string, number>
}

// Lógica 3D de tracking de imágenes y planos de video.
export function ARScene({ targets, targetsSrc, aspects }: ARSceneProps) {
  return (
    <a-scene
      mindar-image={[
        `imageTargetSrc: ${targetsSrc}`,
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
      <a-assets />

      <a-camera position="0 0 0" look-controls="enabled: false" />

      {targets.map((target) => {
        const height = String(aspects[target.id] ?? 1)
        return (
          <a-entity
            key={target.index}
            mindar-image-target={`targetIndex: ${target.index}`}
            smooth-track="factor: 0.15"
            play-on-target
          >
            <a-plane
              color="#000000"
              opacity="0.6"
              position="0 0 0"
              width="1"
              height={height}
              visible="false"
            />
            {/* Spinner */}
            <a-ring
              color="#ffffff"
              radius-inner="0.08"
              radius-outer="0.12"
              position="0 0 0.01"
              visible="false"
              animation="property: rotation; to: 0 0 -360; loop: true; dur: 1000; easing: linear"
            />
            <a-video
              src={`#${target.id}`}
              position="0 0 0"
              width="1"
              height={height}
              rotation="0 0 0"
              visible="false"
            />
          </a-entity>
        )
      })}
    </a-scene>
  )
}
export default ARScene

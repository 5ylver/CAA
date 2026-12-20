import { useRef } from 'react'
import { CATEGORY_META, isPictogramCategory } from '@/lib/categories'
import { ARTarget } from '../types'

interface ARGalleryProps {
  targets: ARTarget[]
  galleryOpen: boolean
  setGalleryOpen: (open: boolean) => void
  playVideoManually: (target: ARTarget) => void
}

// Color de la tarjeta según su categoría (paleta C)
function cardColors(target: ARTarget): React.CSSProperties {
  const meta = isPictogramCategory(target.category) ? CATEGORY_META[target.category] : CATEGORY_META.social
  return { borderColor: meta.color, background: meta.tint }
}

export function ARGallery({
  targets,
  galleryOpen,
  setGalleryOpen,
  playVideoManually,
}: ARGalleryProps) {
  const scrollRef = useRef<HTMLDivElement>(null)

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

  return (
    <div className="ar-gallery-panel">
      <div className={`ar-gallery-shelf${galleryOpen ? ' open' : ''}`}>
        <div className="ar-gallery-container">
          <button
            className="ar-gallery-arrow-left"
            onClick={scrollLeft}
            aria-label="Desplazar a la izquierda"
          >
            ‹
          </button>

          <div className="ar-gallery-scroll" ref={scrollRef}>
            {targets.map((target) => (
              <button
                key={target.id}
                className="ar-gallery-card"
                style={cardColors(target)}
                onClick={() => playVideoManually(target)}
                aria-label={`Reproducir acción ${target.label}`}
              >
                {target.label}
              </button>
            ))}
          </div>

          <button
            className="ar-gallery-arrow-right"
            onClick={scrollRight}
            aria-label="Desplazar a la derecha"
          >
            ›
          </button>
        </div>
      </div>

      <button
        className={`ar-gallery-toggle${galleryOpen ? ' open' : ''}`}
        onClick={() => setGalleryOpen(!galleryOpen)}
        aria-label={galleryOpen ? 'Cerrar galería' : 'Abrir galería de pictogramas'}
      >
        ▲
      </button>
    </div>
  )
}

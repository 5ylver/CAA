import { ARTarget } from '../../ar/types'

interface SelectableTarget extends ARTarget {
  selected: boolean
}

interface CardSelectorGridProps {
  targets: SelectableTarget[]
  onToggle: (id: string) => void
  onSelectAll: () => void
  onDeselectAll: () => void
}

export function CardSelectorGrid({
  targets,
  onToggle,
  onSelectAll,
  onDeselectAll,
}: CardSelectorGridProps) {
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Seleccionar Marcadores Oficiales</h2>
        {targets.length > 0 && (
          <div className="flex gap-4">
            <button
              onClick={onSelectAll}
              className="text-sm text-blue-400 hover:text-blue-300 transition-colors cursor-pointer"
            >
              Seleccionar Todo
            </button>
            <button
              onClick={onDeselectAll}
              className="text-sm text-gray-400 hover:text-gray-300 transition-colors cursor-pointer"
            >
              Deseleccionar Todo
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
        {targets.map((target) => (
          <div
            key={target.id}
            onClick={() => onToggle(target.id)}
            className={`group relative aspect-square rounded-2xl overflow-hidden cursor-pointer transition-all duration-200 bg-gray-800 ${
              target.selected
                ? 'ring-4 ring-blue-500 shadow-lg shadow-blue-500/20 scale-[0.98]'
                : 'ring-1 ring-gray-700 hover:ring-gray-500 hover:scale-[1.02]'
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={target.imageSrc}
              alt={target.label}
              className={`w-full h-full object-cover transition-opacity duration-200 ${
                target.selected ? 'opacity-100' : 'opacity-50 group-hover:opacity-80'
              }`}
              onError={(e) => {
                // Muestra un fallback visual en caso de que la imagen aún no exista en /public
                const imgElement = e.target as HTMLImageElement
                imgElement.onerror = null
                imgElement.src =
                  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 24 24" fill="none" stroke="%236b7280" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>'
              }}
            />

            {/* Etiqueta de texto (Label) */}
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent pt-8 pb-3 px-3 text-center text-white">
              <span className="font-semibold text-sm drop-shadow-md">{target.label}</span>
            </div>

            {/* Checkbox Overlay */}
            <div className="absolute top-3 right-3">
              <div
                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                  target.selected
                    ? 'bg-blue-500 border-blue-500 text-white'
                    : 'bg-black/50 border-white/70 text-transparent'
                }`}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

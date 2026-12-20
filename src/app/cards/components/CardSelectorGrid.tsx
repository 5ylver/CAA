import { CATEGORIES, CATEGORY_META, PictogramCategory, isPictogramCategory } from '@/lib/categories'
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

export function CardSelectorGrid({ targets, onToggle, onSelectAll, onDeselectAll }: CardSelectorGridProps) {
  // Agrupa por categoría, en el orden definido en categories.ts
  const groups = CATEGORIES.map((cat: PictogramCategory) => ({
    cat,
    items: targets.filter((t) => (isPictogramCategory(t.category) ? t.category : 'social') === cat),
  })).filter((g) => g.items.length > 0)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-extrabold">2 · Elige tus pictogramas</h2>
        {targets.length > 0 && (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onSelectAll}
              className="cursor-pointer rounded-full border-[3px] border-[#1F2A44] bg-white px-4 py-2 text-sm font-extrabold hover:bg-[#F1F5FB]"
            >
              Todos
            </button>
            <button
              type="button"
              onClick={onDeselectAll}
              className="cursor-pointer rounded-full border-[3px] border-[#1F2A44] bg-white px-4 py-2 text-sm font-extrabold hover:bg-[#F1F5FB]"
            >
              Ninguno
            </button>
          </div>
        )}
      </div>

      {groups.map(({ cat, items }) => {
        const meta = CATEGORY_META[cat]
        return (
          <section key={cat} className="flex flex-col gap-3">
            <h3 className="flex items-center gap-2 text-sm font-extrabold text-[#3D4760]">
              <span className="h-3 w-3 rounded-full" style={{ backgroundColor: meta.color }} />
              {meta.label}
            </h3>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
              {items.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={t.selected}
                  onClick={() => onToggle(t.id)}
                  className={`flex cursor-pointer flex-col overflow-hidden rounded-[22px] bg-white text-left transition-all ${
                    t.selected ? 'opacity-100 hover:-translate-y-0.5' : 'opacity-50 hover:opacity-80'
                  }`}
                  style={{
                    border: `4px solid ${t.selected ? meta.color : '#E4E7EE'}`,
                    boxShadow: t.selected ? `0 8px 0 ${meta.color}55` : 'none',
                  }}
                >
                  <div className="grid h-32 place-items-center p-3" style={{ backgroundColor: meta.tint }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={t.imageSrc} alt={t.label} className="h-full w-full object-contain" loading="lazy" />
                  </div>
                  <div className="flex flex-col gap-0.5 px-3 py-3">
                    <span className="text-base font-extrabold text-[#1F2A44]">{t.label}</span>
                    <span className="text-xs font-semibold text-[#5B6478]">
                      {t.selected ? 'Seleccionada' : 'No incluida'}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )
      })}
    </div>
  )
}

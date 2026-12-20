interface GridSizeSelectorProps {
  gridSize: number
  setGridSize: (size: number) => void
}

const SIZES = [1, 2, 4, 6, 9]

// Columnas de la mini hoja A4 para cada formato
const columnsFor = (n: number) => (n <= 1 ? 1 : n <= 4 ? 2 : 3)

export function GridSizeSelector({ gridSize, setGridSize }: GridSizeSelectorProps) {
  const cols = columnsFor(gridSize)
  const cells = Array.from({ length: gridSize })

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-lg font-extrabold">1 · Formato A4</h2>

      <div role="group" aria-label="Tarjetas por hoja" className="grid grid-cols-5 gap-2">
        {SIZES.map((n) => {
          const active = gridSize === n
          return (
            <button
              key={n}
              type="button"
              aria-pressed={active}
              onClick={() => setGridSize(n)}
              className={`cursor-pointer rounded-xl border-[3px] border-[#1F2A44] py-3 text-lg font-black transition-transform hover:-translate-y-0.5 ${
                active ? 'bg-[#3B8BD9] text-white shadow-[0_4px_0_#1F2A44]' : 'bg-white text-[#1F2A44]'
              }`}
            >
              {n}
            </button>
          )
        })}
      </div>

      <div className="flex justify-center">
        <div
          aria-hidden="true"
          className="grid aspect-[210/297] w-48 gap-2 rounded-lg border-[3px] border-[#1F2A44] bg-white p-3"
          style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
        >
          {cells.map((_, i) => (
            <div key={i} className="rounded-md bg-[#DDEEFD]" />
          ))}
        </div>
      </div>
      <p className="text-center text-sm text-[#5B6478]">
        {gridSize} {gridSize === 1 ? 'tarjeta' : 'tarjetas'} por hoja
      </p>
    </div>
  )
}

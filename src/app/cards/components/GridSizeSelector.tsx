interface GridSizeSelectorProps {
  gridSize: number
  setGridSize: (size: number) => void
}

export function GridSizeSelector({ gridSize, setGridSize }: GridSizeSelectorProps) {
  const sizes = [1, 2, 4, 6, 9]

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-xl font-semibold flex items-center gap-2">
        <span className="bg-purple-500 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm">
          1
        </span>
        Formato de Impresión (A4)
      </h2>
      <p className="text-gray-400 text-sm mb-2">
        Selecciona cuántas tarjetas deseas imprimir por hoja. El sistema ajustará automáticamente el
        tamaño de forma uniforme.
      </p>
      <div className="grid grid-cols-3 gap-3">
        {sizes.map((num) => (
          <button
            key={num}
            onClick={() => setGridSize(num)}
            className={`rounded-xl py-3 px-4 font-medium transition-all cursor-pointer ${
              gridSize === num
                ? 'bg-purple-600 text-white shadow-md shadow-purple-500/20 ring-2 ring-purple-400 ring-offset-2 ring-offset-gray-800'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            {num} por página
          </button>
        ))}
      </div>
    </div>
  )
}

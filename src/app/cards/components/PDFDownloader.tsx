interface PDFDownloaderProps {
  selectedCount: number
  totalCount: number
  isGenerating: boolean
  onGenerate: () => void
}

export function PDFDownloader({
  selectedCount,
  totalCount,
  isGenerating,
  onGenerate,
}: PDFDownloaderProps) {
  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-xl font-semibold flex items-center gap-2">
        <span className="bg-emerald-500 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm">
          2
        </span>
        Descargar PDF
      </h2>
      <p className="text-gray-400 text-sm mb-2">
        Genera el documento con los pictogramas seleccionados, listo para imprimir a color y usar con
        los niños.
      </p>
      <div className="flex flex-col h-full justify-end gap-4">
        <div className="text-gray-300 text-sm">
          Tarjetas listas:{' '}
          <span className="font-bold text-white text-lg">{selectedCount}</span> /{' '}
          {totalCount}
        </div>
        <button
          onClick={onGenerate}
          disabled={selectedCount === 0 || isGenerating}
          className={`w-full font-bold py-4 px-6 rounded-xl shadow-lg transition-all flex items-center justify-center gap-3 cursor-pointer ${selectedCount > 0 && !isGenerating
              ? 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white hover:shadow-indigo-500/25'
              : 'bg-gray-700 text-gray-500 cursor-not-allowed'
            }`}
        >
          {isGenerating ? (
            <>
              <svg
                className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              Procesando...
            </>
          ) : (
            <>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                />
              </svg>
              Descargar Documento
            </>
          )}
        </button>
      </div>
    </div>
  )
}

interface PDFDownloaderProps {
  selectedCount: number
  totalCount: number
  isGenerating: boolean
  onGenerate: () => void
}

export function PDFDownloader({ selectedCount, totalCount, isGenerating, onGenerate }: PDFDownloaderProps) {
  const enabled = selectedCount > 0 && !isGenerating

  return (
    <div className="flex flex-col gap-4">
      <div className="text-base text-[#3D4760]">
        Tarjetas listas{' '}
        <strong className="text-3xl font-black text-[#1F2A44]">{selectedCount}</strong>
        <span className="text-[#5B6478]"> / {totalCount}</span>
      </div>
      <button
        type="button"
        onClick={onGenerate}
        disabled={!enabled}
        className={`w-full rounded-full px-6 py-4 text-xl font-black transition-transform ${
          enabled
            ? 'cursor-pointer bg-[#3B8BD9] text-white shadow-[0_6px_0_#2A6DB3] hover:-translate-y-0.5 active:translate-y-1 active:shadow-[0_2px_0_#2A6DB3]'
            : 'cursor-not-allowed bg-[#E4E7EE] text-[#8A93A6] shadow-none'
        }`}
      >
        {isGenerating ? 'Generando PDF…' : 'Descargar PDF'}
      </button>
    </div>
  )
}

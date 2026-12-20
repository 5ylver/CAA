'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'

import { CardSelectorGrid } from './components/CardSelectorGrid'
import { GridSizeSelector } from './components/GridSizeSelector'
import { PDFDownloader } from './components/PDFDownloader'

import { ARTarget } from '../ar/types'
import { generatePDF } from './utils/pdf'

interface SelectableTarget extends ARTarget {
  selected: boolean
}

export default function CardsPage() {
  const [targets, setTargets] = useState<SelectableTarget[]>([])
  const [gridSize, setGridSize] = useState<number>(4) // Tarjetas por hoja
  const [isGenerating, setIsGenerating] = useState(false)

  useEffect(() => {
    // Catálogo desde la API, con todos los pictogramas seleccionados por defecto
    let cancelled = false
    fetch('/api/pictograms')
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(res.statusText))))
      .then((data: ARTarget[]) => {
        if (!cancelled) setTargets(data.map((t) => ({ ...t, selected: true })))
      })
      .catch((err) => console.error('No se pudieron cargar los pictogramas', err))
    return () => {
      cancelled = true
    }
  }, [])

  const toggleSelection = (id: string) => {
    setTargets((prev) => prev.map((t) => (t.id === id ? { ...t, selected: !t.selected } : t)))
  }

  const setAll = (selected: boolean) => {
    setTargets((prev) => prev.map((t) => ({ ...t, selected })))
  }

  const handleGeneratePDF = async () => {
    const selected = targets.filter((t) => t.selected)
    if (selected.length === 0) {
      alert('Por favor selecciona al menos una imagen para descargar.')
      return
    }

    setIsGenerating(true)
    try {
      await generatePDF(selected, gridSize)
    } catch (err) {
      console.error(err)
      alert(err instanceof Error ? err.message : 'Ocurrió un error al generar el documento.')
    } finally {
      setIsGenerating(false)
    }
  }

  const selectedCount = targets.filter((t) => t.selected).length

  return (
    <main
      className="min-h-screen bg-[#FFF7EC] px-6 py-8 text-[#1F2A44] md:px-14"
      style={{ fontFamily: 'var(--font-nunito), system-ui, sans-serif' }}
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-8">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-4xl leading-tight font-black tracking-tight md:text-5xl">
              Tarjetas de <span className="text-[#3B8BD9]">pictogramas</span>
            </h1>
            <p className="mt-2 text-lg text-[#3D4760]">
              Elige las que quieras imprimir y descárgalas en un PDF.
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              href="/"
              className="rounded-full border-[3px] border-[#1F2A44] bg-white px-5 py-2.5 text-base font-extrabold shadow-[0_5px_0_#1F2A44] transition-transform hover:-translate-y-0.5"
            >
              ← Inicio
            </Link>
            <Link
              href="/ar"
              className="rounded-full bg-[#E8554E] px-5 py-2.5 text-base font-extrabold text-white shadow-[0_5px_0_#B93F39] transition-transform hover:-translate-y-0.5"
            >
              Abrir la cámara
            </Link>
          </div>
        </header>

        <div className="flex flex-wrap items-start gap-8">
          <aside className="flex w-full flex-col gap-6 rounded-[28px] bg-white p-7 shadow-[0_8px_0_#1F2A4414] lg:sticky lg:top-6 lg:w-80 lg:shrink-0">
            <GridSizeSelector gridSize={gridSize} setGridSize={setGridSize} />
            <PDFDownloader
              selectedCount={selectedCount}
              totalCount={targets.length}
              isGenerating={isGenerating}
              onGenerate={handleGeneratePDF}
            />
          </aside>

          <section className="min-w-0 flex-1">
            <CardSelectorGrid
              targets={targets}
              onToggle={toggleSelection}
              onSelectAll={() => setAll(true)}
              onDeselectAll={() => setAll(false)}
            />
          </section>
        </div>
      </div>
    </main>
  )
}

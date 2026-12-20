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
  const [gridSize, setGridSize] = useState<number>(4) // Default 4 images per page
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
    setTargets(targets.map((t) => (t.id === id ? { ...t, selected: !t.selected } : t)))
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
    } catch (err: any) {
      console.error(err)
      alert(err.message || 'Ocurrió un error al generar el documento.')
    } finally {
      setIsGenerating(false)
    }
  }

  const handleSelectAll = () => {
    setTargets(targets.map((t) => ({ ...t, selected: true })))
  }

  const handleDeselectAll = () => {
    setTargets(targets.map((t) => ({ ...t, selected: false })))
  }

  const selectedCount = targets.filter((t) => t.selected).length

  return (
    <main className="min-h-screen bg-gray-900 text-white p-6 md:p-12 font-sans">
      <div className="max-w-6xl mx-auto">
        {/* Encabezado y Navegación */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-6">
          <div>
            <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
              Tarjetas de Pictogramas AR
            </h1>
            <p className="text-gray-400">
              Configura, selecciona y descarga los marcadores oficiales para usarlos con la cámara
              AR.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 bg-gray-800 hover:bg-gray-700 text-gray-300 font-semibold py-3 px-6 rounded-full border border-gray-700 shadow-md transition-transform hover:scale-105 active:scale-95"
            >
              ← Inicio
            </Link>
            <Link
              href="/ar"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-bold py-3 px-8 rounded-full shadow-lg transition-transform hover:scale-105 active:scale-95"
            >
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
                  d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                />
              </svg>
              Iniciar Experiencia AR
            </Link>
          </div>
        </div>

        {/* Panel de Herramientas */}
        <div className="bg-gray-800 rounded-3xl p-6 md:p-8 shadow-xl border border-gray-700 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <GridSizeSelector gridSize={gridSize} setGridSize={setGridSize} />
            <PDFDownloader
              selectedCount={selectedCount}
              totalCount={targets.length}
              isGenerating={isGenerating}
              onGenerate={handleGeneratePDF}
            />
          </div>
        </div>

        {/* Galería de Selección */}
        <CardSelectorGrid
          targets={targets}
          onToggle={toggleSelection}
          onSelectAll={handleSelectAll}
          onDeselectAll={handleDeselectAll}
        />
      </div>
    </main>
  )
}

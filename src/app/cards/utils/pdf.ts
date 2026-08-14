import { jsPDF } from 'jspdf'

import { ARTarget } from '../../ar/types'

export const fetchImageAsDataUrl = async (url: string): Promise<string> => {
  try {
    const response = await fetch(url)
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`)
    const blob = await response.blob()
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onloadend = () => resolve(reader.result as string)
      reader.onerror = reject
      reader.readAsDataURL(blob)
    })
  } catch (e) {
    console.warn(`No se pudo cargar la imagen desde ${url}. Se usará un placeholder.`, e)
    // Retorna un píxel transparente en base64
    return 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'
  }
}

export const generatePDF = async (selectedTargets: ARTarget[], gridSize: number): Promise<void> => {
  if (selectedTargets.length === 0) {
    throw new Error('Por favor selecciona al menos una imagen para descargar.')
  }

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  })

  const pageWidth = 210
  const pageHeight = 297
  const margin = 15
  const gap = 10 // Espacio entre imágenes en mm

  const usableWidth = pageWidth - margin * 2
  const usableHeight = pageHeight - margin * 2

  let cols = 2
  let rows = 2

  if (gridSize === 4) {
    cols = 2
    rows = 2
  } else if (gridSize === 6) {
    cols = 2
    rows = 3
  } else if (gridSize === 9) {
    cols = 3
    rows = 3
  } else if (gridSize === 2) {
    cols = 1
    rows = 2
  } else if (gridSize === 1) {
    cols = 1
    rows = 1
  }

  const cellWidth = (usableWidth - (cols - 1) * gap) / cols
  const cellHeight = (usableHeight - (rows - 1) * gap) / rows

  let currentImageIndex = 0

  while (currentImageIndex < selectedTargets.length) {
    if (currentImageIndex > 0) {
      pdf.addPage()
    }

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (currentImageIndex >= selectedTargets.length) break

        const target = selectedTargets[currentImageIndex]

        const x = margin + c * (cellWidth + gap)
        const y = margin + r * (cellHeight + gap)

        // Obtenemos la imagen en Base64
        const dataUrl = await fetchImageAsDataUrl(target.imageSrc)

        try {
          pdf.addImage(dataUrl, 'JPEG', x, y, cellWidth, cellHeight)

          pdf.setDrawColor(220, 220, 220)
          pdf.setLineWidth(0.5)
          pdf.rect(x, y, cellWidth, cellHeight)

          pdf.setFontSize(12)
          pdf.setTextColor(100, 100, 100)

          const textWidth = pdf.getTextWidth(target.label)
          const textX = x + (cellWidth - textWidth) / 2
          pdf.text(target.label, textX, y + cellHeight + 6)
        } catch (e) {
          console.error('Error renderizando imagen en PDF', e)
        }

        currentImageIndex++
      }
    }
  }

  pdf.save('tarjetas-pictogramas.pdf')
}

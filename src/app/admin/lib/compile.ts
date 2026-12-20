// Se carga el mismo bundle que usa la RA: /ar/js/aframe.min.js y /ar/js/mindar-image-aframe.prod.js.
interface MindarCompiler {
  compileImageTargets(
    images: HTMLImageElement[],
    onProgress?: (percent: number) => void,
  ): Promise<void>
  exportData(): Promise<ArrayBuffer>
}

type MindarCompilerCtor = new () => MindarCompiler

interface MindarWindow {
  AFRAME?: unknown
  MINDAR?: { IMAGE?: { Compiler?: MindarCompilerCtor } }
}

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve()
      return
    }
    const script = document.createElement('script')
    script.src = src
    script.async = false
    script.onload = () => resolve()
    script.onerror = () => reject(new Error(`No se pudo cargar ${src}`))
    document.head.appendChild(script)
  })
}

async function getCompiler(): Promise<MindarCompilerCtor> {
  const w = window as unknown as MindarWindow
  if (!w.AFRAME) await loadScript('/ar/js/aframe.min.js')
  if (!w.MINDAR?.IMAGE?.Compiler)
    await loadScript('/ar/js/mindar-image-aframe.prod.js')
  const Compiler = w.MINDAR?.IMAGE?.Compiler
  if (!Compiler) throw new Error('El compilador de MindAR no está disponible')
  return Compiler
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    // Necesario para leer los píxeles de imágenes alojadas en Blob (requiere CORS)
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () =>
      reject(
        new Error(`No se pudo cargar la imagen ${src} (revisa CORS en Blob)`),
      )
    img.src = src
  })
}

/**
 * Compila las imágenes en el orden recibido. El índice de cada imagen es su posición en el array.
 * Devuelve el contenido de un archivo .mind.
 */
export async function compileTargets(
  imageUrls: string[],
  onStatus: (message: string) => void,
): Promise<Blob> {
  if (imageUrls.length === 0)
    throw new Error('No hay pictogramas activos para compilar')

  const Compiler = await getCompiler()

  const images: HTMLImageElement[] = []
  for (const [i, url] of imageUrls.entries()) {
    onStatus(`Cargando imagen ${i + 1} de ${imageUrls.length}…`)
    images.push(await loadImage(url))
  }

  const compiler = new Compiler()
  await compiler.compileImageTargets(images, (percent) => {
    onStatus(`Compilando… ${Math.round(percent)}%`)
  })
  const data = await compiler.exportData()
  return new Blob([data], { type: 'application/octet-stream' })
}

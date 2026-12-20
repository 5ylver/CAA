import { sql } from './db'

export interface Pictogram {
  id: string
  label: string
  videoUrl: string
  imageUrl: string
  targetIndex: number | null
  sortOrder: number
  active: boolean
}

export interface PublicPictogram {
  index: number
  id: string
  videoSrc: string
  imageSrc: string
  label: string
}

interface PictogramRow {
  id: string
  label: string
  video_url: string
  image_url: string
  target_index: number | null
  sort_order: number
  active: boolean
}

const toPictogram = (r: PictogramRow): Pictogram => ({
  id: r.id,
  label: r.label,
  videoUrl: r.video_url,
  imageUrl: r.image_url,
  targetIndex: r.target_index,
  sortOrder: r.sort_order,
  active: r.active,
})

export const ID_PATTERN = /^[a-z0-9-]+$/

export type PictogramInput = Partial<{
  id: string
  label: string
  videoUrl: string
  imageUrl: string
  sortOrder: number
  active: boolean
}>

export function validatePictogramInput(
  input: PictogramInput,
  creating: boolean,
): string | null {
  if (creating) {
    if (!input.id || !ID_PATTERN.test(input.id)) {
      return 'El identificador solo puede contener minúsculas, números y guiones'
    }
    if (!input.videoUrl) return 'Falta el vídeo'
    if (!input.imageUrl) return 'Falta la imagen'
  }
  if (input.id !== undefined && !ID_PATTERN.test(input.id)) {
    return 'Identificador no válido'
  }
  if (input.label !== undefined && input.label.trim().length === 0) {
    return 'La etiqueta no puede estar vacía'
  }
  if (input.sortOrder !== undefined && !Number.isInteger(input.sortOrder)) {
    return 'El orden debe ser un número entero'
  }
  return null
}

export async function listPictograms(): Promise<Pictogram[]> {
  const rows = (await sql`
    SELECT id, label, video_url, image_url, target_index, sort_order, active
    FROM pictograms
    ORDER BY sort_order, id
  `) as PictogramRow[]
  return rows.map(toPictogram)
}

// Solo los pictogramas activos y compilados en targets.mind, con el formato de la RA
export async function listPublicPictograms(): Promise<PublicPictogram[]> {
  const rows = (await sql`
    SELECT id, label, video_url, image_url, target_index
    FROM pictograms
    WHERE active = TRUE AND target_index IS NOT NULL
    ORDER BY target_index
  `) as PictogramRow[]
  return rows.map((r) => ({
    index: r.target_index as number,
    id: r.id,
    videoSrc: r.video_url,
    imageSrc: r.image_url,
    label: r.label,
  }))
}

export async function createPictogram(
  input: PictogramInput,
): Promise<Pictogram> {
  const rows = (await sql`
    INSERT INTO pictograms (id, label, video_url, image_url, sort_order, active)
    VALUES (
      ${input.id}, ${input.label ?? input.id}, ${input.videoUrl}, ${input.imageUrl},
      ${input.sortOrder ?? 0}, ${input.active ?? true}
    )
    RETURNING id, label, video_url, image_url, target_index, sort_order, active
  `) as PictogramRow[]
  return toPictogram(rows[0])
}

// Actualización parcial: los campos no enviados conservan su valor.
export async function updatePictogram(
  id: string,
  input: PictogramInput,
): Promise<Pictogram | null> {
  const rows = (await sql`
    UPDATE pictograms SET
      label      = COALESCE(${input.label ?? null}, label),
      video_url  = COALESCE(${input.videoUrl ?? null}, video_url),
      image_url  = COALESCE(${input.imageUrl ?? null}, image_url),
      sort_order = COALESCE(${input.sortOrder ?? null}, sort_order),
      active     = COALESCE(${input.active ?? null}, active),
      updated_at = now()
    WHERE id = ${id}
    RETURNING id, label, video_url, image_url, target_index, sort_order, active
  `) as PictogramRow[]
  return rows[0] ? toPictogram(rows[0]) : null
}

export async function deletePictogram(id: string): Promise<boolean> {
  const rows =
    (await sql`DELETE FROM pictograms WHERE id = ${id} RETURNING id`) as {
      id: string
    }[]
  return rows.length > 0
}

export async function getPictogram(id: string): Promise<Pictogram | null> {
  const rows = (await sql`
    SELECT id, label, video_url, image_url, target_index, sort_order, active
    FROM pictograms
    WHERE id = ${id}
  `) as PictogramRow[]
  return rows[0] ? toPictogram(rows[0]) : null
}

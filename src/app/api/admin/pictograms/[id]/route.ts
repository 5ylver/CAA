import { NextRequest, NextResponse } from 'next/server'
import { unauthorizedResponse } from '@/lib/admin-guard'
import {
  deletePictogram,
  PictogramInput,
  updatePictogram,
  validatePictogramInput,
} from '@/lib/pictograms'

export const dynamic = 'force-dynamic'

type Context = { params: Promise<{ id: string }> }

export async function PATCH(request: NextRequest, { params }: Context) {
  const denied = await unauthorizedResponse()
  if (denied) return denied

  const { id } = await params
  const input = (await request.json()) as PictogramInput
  // El identificador no se cambia: es la clave de referencia de los vídeos y las imágenes
  delete input.id

  const error = validatePictogramInput(input, false)
  if (error) return NextResponse.json({ error }, { status: 400 })

  const updated = await updatePictogram(id, input)
  if (!updated) return NextResponse.json({ error: 'No encontrado' }, { status: 404 })
  return NextResponse.json(updated)
}

export async function DELETE(_request: NextRequest, { params }: Context) {
  const denied = await unauthorizedResponse()
  if (denied) return denied

  const { id } = await params
  const deleted = await deletePictogram(id)
  if (!deleted) return NextResponse.json({ error: 'No encontrado' }, { status: 404 })
  return new NextResponse(null, { status: 204 })
}

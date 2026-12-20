import { NextRequest, NextResponse } from 'next/server'
import { unauthorizedResponse } from '@/lib/admin-guard'
import {
  createPictogram,
  listPictograms,
  PictogramInput,
  validatePictogramInput,
} from '@/lib/pictograms'

export const dynamic = 'force-dynamic'

export async function GET() {
  const denied = await unauthorizedResponse()
  if (denied) return denied
  return NextResponse.json(await listPictograms())
}

export async function POST(request: NextRequest) {
  const denied = await unauthorizedResponse()
  if (denied) return denied

  const input = (await request.json()) as PictogramInput
  const error = validatePictogramInput(input, true)
  if (error) return NextResponse.json({ error }, { status: 400 })

  try {
    const created = await createPictogram(input)
    return NextResponse.json(created, { status: 201 })
  } catch (err) {
    if (err instanceof Error && err.message.includes('duplicate key')) {
      return NextResponse.json(
        { error: 'Ya existe un pictograma con ese identificador' },
        { status: 409 },
      )
    }
    throw err
  }
}

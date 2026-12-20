import { NextRequest, NextResponse } from 'next/server'
import { unauthorizedResponse } from '@/lib/admin-guard'
import { listActivePictogramIds, saveArBuild } from '@/lib/ar-build'

export const dynamic = 'force-dynamic'

interface BuildBody {
  targetsUrl?: unknown
  orderedIds?: unknown
}

export async function POST(request: NextRequest) {
  const denied = await unauthorizedResponse()
  if (denied) return denied

  const body = (await request.json()) as BuildBody
  if (
    typeof body.targetsUrl !== 'string' ||
    !body.targetsUrl.startsWith('https://')
  ) {
    return NextResponse.json(
      { error: 'URL de targets.mind no válida' },
      { status: 400 },
    )
  }
  if (
    !Array.isArray(body.orderedIds) ||
    body.orderedIds.length === 0 ||
    !body.orderedIds.every((id): id is string => typeof id === 'string')
  ) {
    return NextResponse.json(
      { error: 'Lista de pictogramas no válida' },
      { status: 400 },
    )
  }

  // La compilación debe incluir exactamente los pictogramas activos actuales.
  // Si el catálogo cambió mientras se compilaba, los índices no coincidirían con el archivo.
  const orderedIds = body.orderedIds
  const activeIds = await listActivePictogramIds()
  const sameSet =
    new Set(orderedIds).size === orderedIds.length &&
    orderedIds.length === activeIds.length &&
    activeIds.every((id) => orderedIds.includes(id))
  if (!sameSet) {
    return NextResponse.json(
      {
        error: 'El catálogo cambió durante la compilación. Vuelve a compilar.',
      },
      { status: 409 },
    )
  }

  await saveArBuild(body.targetsUrl, orderedIds)
  return NextResponse.json({ ok: true })
}

import Link from 'next/link'
import { notFound } from 'next/navigation'

import { PictogramForm } from '../../components/PictogramForm'

import { getPictogram } from '@/lib/pictograms'

export default async function EditarPictogramaPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const pictogram = await getPictogram(id)
  if (!pictogram) notFound()

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/pictogramas"
          className="text-sm text-slate-500 hover:text-slate-900"
        >
          ← Volver al catálogo
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight">
          Editar &quot;{pictogram.label}&quot;
        </h1>
      </div>
      <PictogramForm mode="edit" initial={pictogram} />
    </div>
  )
}

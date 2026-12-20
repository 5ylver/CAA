import Link from 'next/link'
import { PictogramForm } from '../../components/PictogramForm'

export default function NuevoPictogramaPage() {
  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/pictogramas" className="text-sm text-slate-500 hover:text-slate-900">
          ← Volver al catálogo
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight">Nuevo pictograma</h1>
      </div>
      <PictogramForm mode="create" />
    </div>
  )
}

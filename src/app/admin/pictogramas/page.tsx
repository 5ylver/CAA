import Link from 'next/link'
import { listPictograms } from '@/lib/pictograms'
import { PictogramList } from '../components/PictogramList'

export default async function PictogramasPage() {
  const items = await listPictograms()
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Pictogramas</h1>
          <p className="mt-1 text-sm text-slate-500">{items.length} en total</p>
        </div>
        <Link
          href="/admin/pictogramas/nuevo"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          Nuevo pictograma
        </Link>
      </div>
      <PictogramList items={items} />
    </div>
  )
}

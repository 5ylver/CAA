import { listPictograms } from '@/lib/pictograms'
import Link from 'next/link'

export default async function AdminHomePage() {
  const items = await listPictograms()
  const active = items.filter((p) => p.active)
  const live = active.filter((p) => p.targetIndex !== null)
  const pending = active.filter((p) => p.targetIndex === null)

  const stats = [
    { label: 'Total', value: items.length },
    { label: 'Activos', value: active.length },
    { label: 'En realidad aumentada', value: live.length },
    { label: 'Pendientes de compilar', value: pending.length },
  ]

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Panel de pictogramas
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Resumen del catálogo de CAA y RA.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/admin/pictogramas"
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-50"
          >
            Ver catálogo
          </Link>
          <Link
            href="/admin/pictogramas/nuevo"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Nuevo pictograma
          </Link>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <dt className="text-sm text-slate-500">{s.label}</dt>
            <dd className="mt-2 text-3xl font-semibold tabular-nums">
              {s.value}
            </dd>
          </div>
        ))}
      </dl>

      <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="font-semibold">Pendientes de compilar</h2>
          <p className="text-sm text-slate-500">
            Estos pictogramas no se reconocen en la RA hasta recompilar{' '}
            <code>targets.mind</code>.
          </p>
        </div>
        {pending.length === 0 ? (
          <p className="px-5 py-6 text-sm text-slate-500">
            No hay pictogramas pendientes.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {pending.map((p) => (
              <li
                key={p.id}
                className="flex items-center justify-between gap-4 px-5 py-3"
              >
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.imageUrl}
                    alt=""
                    className="h-10 w-10 rounded-md object-cover"
                  />
                  <div>
                    <div className="font-medium">{p.label}</div>
                    <div className="text-xs text-slate-500">{p.id}</div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <Link
                    href={`/admin/pictogramas/${p.id}`}
                    className="text-sm font-medium text-indigo-600 hover:underline"
                  >
                    Editar
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

'use client'

import type { Pictogram } from '@/lib/pictograms'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { readError, uploadFile } from '../lib/api'
import { compileTargets } from '../lib/compile'

interface ArBuildPanelProps {
  items: Pictogram[]
  targetsUrl: string | null
  compiledAt: string | null
}

function IndexBadge({ targetIndex }: { targetIndex: number | null }) {
  return targetIndex === null ? (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800 ring-1 ring-amber-200">
      <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
      Pendiente de compilar
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800 ring-1 ring-emerald-200">
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
      En RA · índice {targetIndex}
    </span>
  )
}

function plannedOrder(items: Pictogram[]): Pictogram[] {
  return items
    .filter((p) => p.active)
    .sort((a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id))
}

export function ArBuildPanel({
  items,
  targetsUrl,
  compiledAt,
}: ArBuildPanelProps) {
  const router = useRouter()
  const [status, setStatus] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const planned = plannedOrder(items)
  const inactive = items.filter((p) => !p.active)

  const compile = async () => {
    setError(null)
    setBusy(true)
    try {
      const blob = await compileTargets(
        planned.map((p) => p.imageUrl),
        setStatus,
      )

      setStatus('Subiendo targets.mind…')
      const file = new File([blob], 'targets.mind', {
        type: 'application/octet-stream',
      })
      const url = await uploadFile(file, 'ar')

      setStatus('Guardando índices…')
      const res = await fetch('/api/admin/ar-build', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetsUrl: url,
          orderedIds: planned.map((p) => p.id),
        }),
      })
      if (!res.ok) throw new Error(await readError(res))

      setStatus('Compilación completada.')
      router.refresh()
    } catch (err) {
      setStatus(null)
      setError(err instanceof Error ? err.message : 'Error al compilar')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <h2 className="font-semibold">Última compilación</h2>
          {targetsUrl ? (
            <p className="mt-1 text-sm text-slate-500">
              {new Date(compiledAt ?? '').toLocaleString('es-ES')} ·{' '}
              <a
                href={targetsUrl}
                className="text-indigo-600 hover:underline"
                target="_blank"
                rel="noreferrer"
              >
                ver targets.mind
              </a>
            </p>
          ) : (
            <p className="mt-1 text-sm text-slate-500">
              Todavía no se ha compilado desde el panel. La RA usa el archivo
              original del repositorio.
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={compile}
          disabled={busy || planned.length === 0}
          className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
        >
          {busy ? 'Compilando…' : 'Compilar realidad aumentada'}
        </button>
      </section>

      {status && !error && (
        <p
          role="status"
          className="rounded-lg bg-indigo-50 px-4 py-3 text-sm text-indigo-800 ring-1 ring-indigo-200"
        >
          {status}
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200"
        >
          {error}
        </p>
      )}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="font-semibold">
            Orden de compilación ({planned.length})
          </h2>
          <p className="text-sm text-slate-500">
            Cada pictograma recibe el índice indicado.
          </p>
        </div>
        {planned.length === 0 ? (
          <p className="px-5 py-6 text-sm text-slate-500">
            No hay pictogramas activos.
          </p>
        ) : (
          <ol className="divide-y divide-slate-100">
            {planned.map((p, index) => (
              <li
                key={p.id}
                className="flex items-center justify-between gap-4 px-5 py-3"
              >
                <div className="flex items-center gap-3">
                  <span className="w-8 text-right font-mono text-sm text-slate-500 tabular-nums">
                    {index}
                  </span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.imageUrl}
                    alt=""
                    className="h-10 w-10 rounded-md bg-slate-100 object-cover"
                  />
                  <div>
                    <div className="font-medium">{p.label}</div>
                    <div className="text-xs text-slate-500">{p.id}</div>
                  </div>
                </div>
                <IndexBadge targetIndex={p.targetIndex} />
              </li>
            ))}
          </ol>
        )}
      </section>

      {inactive.length > 0 && (
        <p className="text-sm text-slate-500">
          No se incluyen {inactive.length} pictograma(s) inactivo(s):{' '}
          {inactive.map((p) => p.label).join(', ')}.
        </p>
      )}
    </div>
  )
}

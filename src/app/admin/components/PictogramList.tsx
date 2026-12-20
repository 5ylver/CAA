'use client'

import type { Pictogram } from '@/lib/pictograms'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useMemo, useState } from 'react'
import { readError } from '../lib/api'

export function PictogramList({ items }: { items: Pictogram[] }) {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pendingId, setPendingId] = useState<string | null>(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items
    return items.filter(
      (p) => p.label.toLowerCase().includes(q) || p.id.includes(q),
    )
  }, [items, query])

  const toggleActive = async (p: Pictogram) => {
    setError(null)
    setPendingId(p.id)
    const res = await fetch(`/api/admin/pictograms/${p.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ active: !p.active }),
    })
    setPendingId(null)
    if (!res.ok) setError(await readError(res))
    else router.refresh()
  }

  const remove = async (p: Pictogram) => {
    if (
      !window.confirm(
        `¿Eliminar «${p.label}»? Los archivos subidos no se borran.`,
      )
    )
      return
    setError(null)
    setPendingId(p.id)
    const res = await fetch(`/api/admin/pictograms/${p.id}`, {
      method: 'DELETE',
    })
    setPendingId(null)
    if (!res.ok) setError(await readError(res))
    else router.refresh()
  }

  return (
    <div className="space-y-4">
      {error && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200"
        >
          {error}
        </p>
      )}

      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Buscar por etiqueta o identificador…"
        className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm shadow-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none md:max-w-sm"
      />

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs tracking-wide text-slate-500 uppercase">
            <tr>
              <th className="px-5 py-3 font-medium">Pictograma</th>
              <th className="px-5 py-3 font-medium">Orden</th>
              <th className="px-5 py-3 font-medium">Activo</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50/60">
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.imageUrl}
                      alt=""
                      className="h-11 w-11 rounded-md bg-slate-100 object-cover"
                    />
                    <div>
                      <div className="font-medium">{p.label}</div>
                      <div className="text-xs text-slate-500">{p.id}</div>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3 text-slate-600 tabular-nums">
                  {p.sortOrder}
                </td>

                <td className="px-5 py-3">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={p.active}
                    aria-label={p.active ? 'Desactivar' : 'Activar'}
                    disabled={pendingId === p.id}
                    onClick={() => toggleActive(p)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors disabled:opacity-50 ${
                      p.active ? 'bg-indigo-600' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                        p.active ? 'translate-x-5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </td>
                <td className="px-5 py-3 text-right whitespace-nowrap">
                  <Link
                    href={`/admin/pictogramas/${p.id}`}
                    className="font-medium text-indigo-600 hover:underline"
                  >
                    Editar
                  </Link>
                  <button
                    type="button"
                    onClick={() => remove(p)}
                    disabled={pendingId === p.id}
                    className="ml-4 font-medium text-red-600 hover:underline disabled:opacity-50"
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="px-5 py-10 text-center text-slate-500"
                >
                  {items.length === 0
                    ? 'Todavía no hay pictogramas.'
                    : 'Ningún pictograma coincide con la búsqueda.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

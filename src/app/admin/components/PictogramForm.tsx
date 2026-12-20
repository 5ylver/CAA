'use client'

import type { Pictogram } from '@/lib/pictograms'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { FormEvent, useEffect, useMemo, useState } from 'react'
import { CATEGORIES, CATEGORY_META, PictogramCategory } from '@/lib/categories'
import { readError, uploadFile } from '../lib/api'

interface PictogramFormProps {
  mode: 'create' | 'edit'
  initial?: Pictogram
}

const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:bg-slate-100 disabled:text-slate-500'

export function PictogramForm({ mode, initial }: PictogramFormProps) {
  const router = useRouter()
  const editing = mode === 'edit'

  const [id, setId] = useState(initial?.id ?? '')
  const [label, setLabel] = useState(initial?.label ?? '')
  const [sortOrder, setSortOrder] = useState(String(initial?.sortOrder ?? 0))
  const [category, setCategory] = useState<PictogramCategory | ''>(initial?.category ?? '')
  const [active, setActive] = useState(initial?.active ?? true)
  const [video, setVideo] = useState<File | null>(null)
  const [image, setImage] = useState<File | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setSaving(true)
    try {
      const order = Number(sortOrder)
      if (!Number.isInteger(order))
        throw new Error('El orden debe ser un número entero')

      if (editing && initial) {
        // Solo se suben los archivos nuevos
        const body: Record<string, unknown> = {
          label,
          sortOrder: order,
          active,
          category: category || undefined,
        }
        if (video)
          body.videoUrl = await uploadFile(video, `pictograms/${initial.id}`)
        if (image)
          body.imageUrl = await uploadFile(image, `pictograms/${initial.id}`)
        const res = await fetch(`/api/admin/pictograms/${initial.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        })
        if (!res.ok) throw new Error(await readError(res))
      } else {
        if (!video || !image) throw new Error('Selecciona el vídeo y la imagen')
        if (!category) throw new Error('Selecciona una categoría')
        const newId = id.trim()
        const videoUrl = await uploadFile(video, `pictograms/${newId}`)
        const imageUrl = await uploadFile(image, `pictograms/${newId}`)
        const res = await fetch('/api/admin/pictograms', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: newId,
            label,
            sortOrder: order,
            category,
            active,
            videoUrl,
            imageUrl,
          }),
        })
        if (!res.ok) throw new Error(await readError(res))
      }

      router.push('/admin/pictogramas')
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al guardar')
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-semibold">Datos</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-slate-700">
                Identificador
              </span>
              <input
                required={!editing}
                disabled={editing}
                value={editing ? initial?.id : id}
                onChange={(e) => setId(e.target.value)}
                pattern="[a-z0-9-]+"
                placeholder="ej: beber-agua"
                className={inputClass}
              />
              <span className="mt-1 block text-xs text-slate-500">
                Solo minúsculas, números y guiones. No se puede cambiar después.
              </span>
            </label>

            <label className="block text-sm">
              <span className="mb-1 block font-medium text-slate-700">
                Categoría
              </span>
              <select
                required={!editing}
                value={category}
                onChange={(e) => setCategory(e.target.value as PictogramCategory | '')}
                className={inputClass}
              >
                <option value="">Selecciona…</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {CATEGORY_META[c].label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-sm">
              <span className="mb-1 block font-medium text-slate-700">
                Orden en la galería
              </span>
              <input
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className={inputClass}
              />
            </label>

            <label className="block text-sm md:col-span-2">
              <span className="mb-1 block font-medium text-slate-700">
                Etiqueta
              </span>
              <input
                required
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                className={inputClass}
              />
            </label>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-semibold">Archivos</h2>
          <div className="mt-4 grid gap-6 md:grid-cols-2">
            <MediaField
              label="Vídeo"
              accept="video/mp4,video/webm"
              currentUrl={initial?.videoUrl}
              file={video}
              onChange={setVideo}
              required={!editing}
              kind="video"
            />
            <MediaField
              label="Imagen de la tarjeta"
              accept="image/png,image/jpeg,image/webp"
              currentUrl={initial?.imageUrl}
              file={image}
              onChange={setImage}
              required={!editing}
              kind="image"
            />
          </div>
        </section>

        {error && (
          <p
            role="alert"
            className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200"
          >
            {error}
          </p>
        )}

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
          >
            {saving
              ? 'Guardando…'
              : editing
                ? 'Guardar cambios'
                : 'Crear pictograma'}
          </button>
          <Link
            href="/admin/pictogramas"
            className="rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100"
          >
            Cancelar
          </Link>
        </div>
      </div>

      <aside className="space-y-6">
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-semibold">Estado</h2>
          <label className="mt-4 flex items-center justify-between gap-4 text-sm">
            <span>
              <span className="block font-medium text-slate-700">Activo</span>
              <span className="block text-xs text-slate-500">
                Visible en la RA y en las tarjetas
              </span>
            </span>
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              className="h-5 w-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
          </label>
          {editing && initial && (
            <div className="mt-6 border-t border-slate-100 pt-4">
              {initial.targetIndex === null && (
                <p className="mt-2 text-xs text-slate-500">
                  La imagen debe incluirse en <code>targets.mind</code> para que
                  este pictograma se reconozca en la RA.
                </p>
              )}
            </div>
          )}
        </section>
      </aside>
    </form>
  )
}

function MediaField({
  label,
  accept,
  currentUrl,
  file,
  onChange,
  required,
  kind,
}: {
  label: string
  accept: string
  currentUrl?: string
  file: File | null
  onChange: (f: File | null) => void
  required: boolean
  kind: 'video' | 'image'
}) {
  // Una URL de objeto por archivo, liberada al cambiarlo o desmontar el campo
  const localUrl = useMemo(
    () => (file ? URL.createObjectURL(file) : null),
    [file],
  )
  useEffect(
    () => () => {
      if (localUrl) URL.revokeObjectURL(localUrl)
    },
    [localUrl],
  )
  const preview = localUrl ?? currentUrl
  return (
    <div className="space-y-2 text-sm">
      <span className="block font-medium text-slate-700">{label}</span>
      <div className="flex aspect-video items-center justify-center overflow-hidden rounded-lg border border-dashed border-slate-300 bg-slate-50">
        {preview ? (
          kind === 'video' ? (
            <video
              src={preview}
              className="h-full w-full object-cover"
              muted
              controls
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={preview}
              alt=""
              className="h-full w-full object-contain"
            />
          )
        ) : (
          <span className="text-slate-400">Sin archivo</span>
        )}
      </div>
      <input
        type="file"
        accept={accept}
        required={required && !currentUrl}
        onChange={(e) => onChange(e.target.files?.[0] ?? null)}
        className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-indigo-50 file:px-3 file:py-1.5 file:font-medium file:text-indigo-700 hover:file:bg-indigo-100"
      />
      {currentUrl && (
        <p className="text-xs text-slate-500">
          Deja vacío para conservar el actual.
        </p>
      )}
    </div>
  )
}

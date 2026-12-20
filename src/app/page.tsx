import Link from 'next/link'
import { CATEGORY_META, isPictogramCategory } from '@/lib/categories'
import { listPublicPictograms } from '@/lib/pictograms'

export const dynamic = 'force-dynamic'

const STEPS = [
  { n: 1, title: 'Imprime', text: 'Elige las tarjetas y el formato de hoja A4.', bg: 'bg-[#FDE4E1]', dot: 'bg-[#E8554E]' },
  { n: 2, title: 'Enfoca', text: 'Apunta la cámara a una tarjeta impresa.', bg: 'bg-[#DDEEFD]', dot: 'bg-[#3B8BD9]' },
  { n: 3, title: 'Mira', text: 'El vídeo explicativo aparece sobre la tarjeta.', bg: 'bg-[#FFF1CF]', dot: 'bg-[#E39A0E]' },
]

const CATEGORY_CHIPS = [
  { label: 'Emociones', bg: 'bg-[#FDE4E1]' },
  { label: 'Cuerpo', bg: 'bg-[#DDEEFD]' },
  { label: 'Higiene', bg: 'bg-[#D6F3EE]' },
  { label: 'Social', bg: 'bg-[#FFF1CF]' },
]

// Posiciones de los tres pictogramas destacados
const SLOTS = [
  'top-10 left-0 -rotate-4',
  'top-0 right-0 rotate-3',
  'bottom-0 left-28 -rotate-2',
]

export default async function LandingPage() {
  const featured = (await listPublicPictograms().catch(() => [])).slice(0, 3)

  return (
    <main
      className="flex min-h-screen flex-col gap-14 bg-[#FFF7EC] px-6 py-10 text-[#1F2A44] md:px-16"
      style={{ fontFamily: 'var(--font-nunito), system-ui, sans-serif' }}
    >
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-[#E8554E] text-2xl font-black text-white">
            C
          </div>
          <div>
            <div className="text-xl font-black">CAA + RA</div>
            <div className="text-sm font-semibold text-[#5B6478]">
              Comunicación con realidad aumentada
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {CATEGORY_CHIPS.map((c) => (
            <span
              key={c.label}
              className={`rounded-full px-3.5 py-1.5 text-sm font-extrabold ${c.bg}`}
            >
              {c.label}
            </span>
          ))}
        </div>
      </header>

      <section className="grid items-center gap-14 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="flex flex-col gap-6">
          <h1 className="text-5xl leading-[1.02] font-black tracking-tight md:text-7xl">
            Pictogramas que <span className="text-[#E8554E]">cobran vida</span>
          </h1>
          <p className="max-w-xl text-xl leading-relaxed text-[#3D4760]">
            Imprime las tarjetas, enfócalas con la cámara y mira cómo cada
            acción se explica con un vídeo.
          </p>
          <div className="mt-2 flex flex-wrap gap-4">
            <Link
              href="/cards"
              className="rounded-full bg-[#E8554E] px-8 py-4 text-xl font-black text-white shadow-[0_6px_0_#B93F39] transition-transform hover:-translate-y-0.5 active:translate-y-1 active:shadow-[0_2px_0_#B93F39]"
            >
              Crear tarjetas →
            </Link>
            <Link
              href="/ar"
              className="rounded-full border-[3px] border-[#1F2A44] bg-white px-8 py-4 text-xl font-black shadow-[0_6px_0_#1F2A44] transition-transform hover:-translate-y-0.5 active:translate-y-1 active:shadow-[0_2px_0_#1F2A44]"
            >
              Abrir la cámara
            </Link>
          </div>
        </div>

        <div className="relative mx-auto h-[420px] w-full max-w-md">
          {featured.map((p, i) => {
            const meta = isPictogramCategory(p.category)
              ? CATEGORY_META[p.category]
              : CATEGORY_META.social
            return (
              <div
                key={p.id}
                className={`absolute flex h-64 w-60 flex-col overflow-hidden rounded-[28px] bg-white shadow-[0_8px_0_#1F2A4414] ${SLOTS[i]}`}
                style={{ border: `4px solid ${meta.color}` }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.imageSrc}
                  alt={p.label}
                  className="h-44 w-full object-contain p-3"
                  style={{ backgroundColor: meta.tint }}
                />
                <span className="px-4 py-3 text-lg font-extrabold">
                  {p.label}
                </span>
              </div>
            )
          })}
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-3">
        {STEPS.map((s) => (
          <div
            key={s.n}
            className={`flex flex-col gap-3 rounded-[28px] p-7 ${s.bg}`}
          >
            <div
              className={`grid h-11 w-11 place-items-center rounded-full text-xl font-black text-white ${s.dot}`}
            >
              {s.n}
            </div>
            <h2 className="text-3xl font-black">{s.title}</h2>
            <p className="text-lg leading-relaxed text-[#3D4760]">{s.text}</p>
          </div>
        ))}
      </section>

      <footer className="mt-auto text-sm font-semibold text-[#5B6478]">
        Proyecto CAA + Realidad Aumentada · Diseñado para el aprendizaje
        inclusivo.
      </footer>
    </main>
  )
}

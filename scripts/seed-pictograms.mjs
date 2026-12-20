// Uso: node --env-file=.env.local scripts/seed-pictograms.mjs
// Es idempotente: no modifica filas existentes (ni etiquetas, estados, índices compilados ni categorías editadas desde el panel).
import { readdirSync, readFileSync } from 'node:fs'
import { neon } from '@neondatabase/serverless'

if (!process.env.DATABASE_URL) {
  console.error('Falta DATABASE_URL (.env.local o variables de Vercel)')
  process.exit(1)
}

const sql = neon(process.env.DATABASE_URL)

// index = posición en public/ar/targets.mind
const SEED = [
  {
    index: 0,
    id: 'gritar',
    label: 'No gritar',
    video: '/ar/gritar.mp4',
    image: '/img/gritar.png',
    category: 'calma',
  },
  {
    index: 1,
    id: 'sentarse',
    label: 'Sentarse',
    video: '/ar/sentarse.mp4',
    image: '/img/sentarse.jpeg',
    category: 'cuerpo',
  },
  {
    index: 2,
    id: 'golpear',
    label: 'No golpear',
    video: '/ar/golpear.mp4',
    image: '/img/golpear.png',
    category: 'cuerpo',
  },
  {
    index: 3,
    id: 'empujar',
    label: 'No empujar',
    video: '/ar/empujar.mp4',
    image: '/img/empujar.png',
    category: 'cuerpo',
  },
  {
    index: 4,
    id: 'cry',
    label: 'No llorar',
    video: '/ar/cry.mp4',
    image: '/img/cry.png',
    category: 'calma',
  },
  {
    index: 5,
    id: 'mano',
    label: 'Levantar la mano',
    video: '/ar/mano.mp4',
    image: '/img/mano.jpg',
    category: 'social',
  },
  {
    index: 6,
    id: 'aplauso',
    label: 'Aplausos',
    video: '/ar/aplauso.mp4',
    image: '/img/aplauso.png',
    category: 'social',
  },
  {
    index: 7,
    id: 'silencio',
    label: 'Silencio',
    video: '/ar/silencio.mp4',
    image: '/img/silencio.png',
    category: 'calma',
  },
  {
    index: 8,
    id: 'manos',
    label: 'Lavarse las manos',
    video: '/ar/manos.mp4',
    image: '/img/manos.jpg',
    category: 'higiene',
  },
  {
    index: 9,
    id: 'dientes',
    label: 'Lavarse los dientes',
    video: '/ar/dientes.mp4',
    image: '/img/dientes.jpg',
    category: 'higiene',
  },
  {
    index: 10,
    id: 'compartir',
    label: 'Compartir',
    video: '/ar/compartir.mp4',
    image: '/img/compartir.jpg',
    category: 'social',
  },
  {
    index: 11,
    id: 'ayudar',
    label: 'Ayudar',
    video: '/ar/ayudar.mp4',
    image: '/img/ayudar.jpg',
    category: 'social',
  },
]

const migrationsDir = new URL('../migrations/', import.meta.url)
const files = readdirSync(migrationsDir)
  .filter((f) => f.endsWith('.sql'))
  .sort()
for (const file of files) {
  await sql.query(readFileSync(new URL(file, migrationsDir), 'utf8'))
  console.log(`Migración aplicada: ${file}`)
}

for (const p of SEED) {
  await sql`
    INSERT INTO pictograms (id, label, video_url, image_url, category, target_index, sort_order)
    VALUES (${p.id}, ${p.label}, ${p.video}, ${p.image}, ${p.category}, ${p.index}, ${p.index})
    ON CONFLICT (id) DO NOTHING
  `
  await sql`UPDATE pictograms SET category = ${p.category} WHERE id = ${p.id} AND category IS NULL`
}

console.log(`${SEED.length} pictogramas sembrados.`)

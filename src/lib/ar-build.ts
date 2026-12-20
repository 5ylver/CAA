import { sql } from './db'

export const DEFAULT_TARGETS_SRC = '/ar/targets.mind'

export interface ArBuild {
  targetsUrl: string
  compiledAt: string
}

export async function getArBuild(): Promise<ArBuild | null> {
  const rows =
    (await sql`SELECT targets_url, compiled_at FROM ar_build WHERE id = 1`) as {
      targets_url: string
      compiled_at: string
    }[]
  if (!rows[0]) return null
  return { targetsUrl: rows[0].targets_url, compiledAt: rows[0].compiled_at }
}

// URL que usa la escena AR para cargar el .mind
export async function getTargetsSrc(): Promise<string> {
  return (await getArBuild())?.targetsUrl ?? DEFAULT_TARGETS_SRC
}

export async function listActivePictogramIds(): Promise<string[]> {
  const rows = (await sql`SELECT id FROM pictograms WHERE active = TRUE`) as {
    id: string
  }[]
  return rows.map((r) => r.id)
}

// Guarda la nueva compilación y reasigna target_index en una única transacción.
export async function saveArBuild(
  targetsUrl: string,
  orderedIds: string[],
): Promise<void> {
  const queries = [
    // Primero se limpian los índices para no chocar con la restricción UNIQUE
    sql`UPDATE pictograms SET target_index = NULL WHERE target_index IS NOT NULL`,
    ...orderedIds.map(
      (id, index) =>
        sql`UPDATE pictograms SET target_index = ${index} WHERE id = ${id}`,
    ),
    sql`
      INSERT INTO ar_build (id, targets_url, compiled_at)
      VALUES (1, ${targetsUrl}, now())
      ON CONFLICT (id) DO UPDATE SET targets_url = EXCLUDED.targets_url, compiled_at = now()
    `,
  ]
  await sql.transaction(queries)
}

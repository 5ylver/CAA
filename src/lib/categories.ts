// Categorías de pictogramas. Este archivo no depende de la base de datos: puede usarse en el cliente.
export const CATEGORIES = ['calma', 'cuerpo', 'higiene', 'social'] as const

export type PictogramCategory = (typeof CATEGORIES)[number]

export const CATEGORY_META: Record<PictogramCategory, { label: string; color: string; tint: string }> = {
  calma: { label: 'Emociones y calma', color: '#E8554E', tint: '#FDE4E1' },
  cuerpo: { label: 'Cuerpo y seguridad', color: '#3B8BD9', tint: '#DDEEFD' },
  higiene: { label: 'Higiene', color: '#1FA596', tint: '#D6F3EE' },
  social: { label: 'Social', color: '#E39A0E', tint: '#FFF1CF' },
}

export function isPictogramCategory(value: unknown): value is PictogramCategory {
  return typeof value === 'string' && (CATEGORIES as readonly string[]).includes(value)
}

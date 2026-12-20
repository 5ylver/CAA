import { auth } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'

// Devuelve una respuesta 401 si no hay sesión; null si la sesión es válida.
export async function unauthorizedResponse(): Promise<NextResponse | null> {
  const { userId } = await auth()
  return userId
    ? null
    : NextResponse.json({ error: 'No autorizado' }, { status: 401 })
}

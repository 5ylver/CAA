import { NextResponse } from 'next/server'
import { listPublicPictograms } from '@/lib/pictograms'

export const dynamic = 'force-dynamic'

export async function GET() {
  const pictograms = await listPublicPictograms()
  return NextResponse.json(pictograms)
}

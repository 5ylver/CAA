import { NextResponse } from 'next/server'
import { getTargetsSrc } from '@/lib/ar-build'

export const dynamic = 'force-dynamic'

export async function GET() {
  return NextResponse.json({ targetsSrc: await getTargetsSrc() })
}

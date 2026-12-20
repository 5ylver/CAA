import { handleUpload, type HandleUploadBody } from '@vercel/blob/client'
import { NextRequest, NextResponse } from 'next/server'
import { unauthorizedResponse } from '@/lib/admin-guard'

export const dynamic = 'force-dynamic'

const VIDEO_TYPES = ['video/mp4', 'video/webm']
const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp']

// Genera tokens de subida directa al navegador (Blob).
// serverless, cuyo límite de petición es de unos 4,5 MB.
export async function POST(request: NextRequest) {
  const denied = await unauthorizedResponse()
  if (denied) return denied

  const body = (await request.json()) as HandleUploadBody

  const jsonResponse = await handleUpload({
    body,
    request,
    onBeforeGenerateToken: async (pathname) => {
      // Archivos compilados de RA (targets.mind) en la carpeta ar/
      if (pathname.startsWith('ar/')) {
        return {
          allowedContentTypes: ['application/octet-stream'],
          maximumSizeInBytes: 50 * 1024 * 1024,
          addRandomSuffix: true,
        }
      }
      return {
        allowedContentTypes: [...VIDEO_TYPES, ...IMAGE_TYPES],
        maximumSizeInBytes: 200 * 1024 * 1024,
        addRandomSuffix: true,
      }
    },
    onUploadCompleted: async () => {},
  })

  return NextResponse.json(jsonResponse)
}

import { createClient } from '@/lib/supabase/client'

export const mediaBucket = 'Media'

const publicObjectMarker = `/storage/v1/object/public/${mediaBucket}/`

export function pathFromPublicUrl(url: string) {
  const markerIndex = url.indexOf(publicObjectMarker)
  if (markerIndex === -1) return null
  return decodeURIComponent(url.slice(markerIndex + publicObjectMarker.length).split('?')[0])
}

export async function uploadToMedia(file: File, folder: string) {
  const extension = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'bin'
  const path = `cms/${folder}/${crypto.randomUUID()}.${extension}`
  const supabase = createClient()
  const { data, error } = await supabase.storage.from(mediaBucket).upload(path, file, {
    cacheControl: '3600',
    contentType: file.type || 'application/octet-stream',
    upsert: false,
  })
  if (error) throw error
  if (!data?.path) throw new Error('Supabase Storage no devolvió el path del archivo subido.')
  return supabase.storage.from(mediaBucket).getPublicUrl(data.path).data.publicUrl
}

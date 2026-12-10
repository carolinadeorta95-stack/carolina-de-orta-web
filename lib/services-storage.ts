import { parseServices } from '@/lib/services'
import { createClient } from '@/lib/supabase/client'
import { mediaBucket, pathFromPublicUrl } from '@/lib/media-storage'

export async function readSavedServicesJson() {
  const { data, error } = await createClient().from('site_settings').select('value').eq('key', 'servicesJson').maybeSingle()
  if (error) {
    console.error('[v0] servicesJson read error:', error.message)
    return '[]'
  }
  return data?.value ?? '[]'
}

export async function removeDroppedServiceImages(previousJson: string, nextJson: string) {
  const keptImages = new Set(parseServices(nextJson).map((service) => service.image))
  const droppedPaths = parseServices(previousJson)
    .map((service) => service.image)
    .filter((url) => url && !keptImages.has(url))
    .map(pathFromPublicUrl)
    .filter((path): path is string => Boolean(path))
  if (!droppedPaths.length) return
  const { error } = await createClient().storage.from(mediaBucket).remove(droppedPaths)
  if (error) throw error
}

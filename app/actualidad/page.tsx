import { notFound } from 'next/navigation'
import { ActualityPage } from '@/components/site-interior-pages'
import { createClient } from '@/lib/supabase/server'
import { loadSiteSettings } from '@/lib/site-settings'

export const metadata = { title: 'Actualidad | Carolina de Orta', description: 'Notas y novedades sobre el mercado inmobiliario y el territorio patagónico.' }
export const dynamic = 'force-dynamic'

export default async function ActualityRoute() {
  const [settings, news] = await Promise.all([
    loadSiteSettings(),
    (async () => {
      try {
        const supabase = await createClient()
        const { data, error } = await supabase.from('news').select('id, title, excerpt, category, cover_image, published_at').eq('status', 'published').order('published_at', { ascending: false })
        if (error) console.error('[v0] Published news load error:', error.message)
        return data ?? []
      } catch (error) {
        console.error('[v0] Published news load error:', error)
        return []
      }
    })(),
  ])
  if (settings.showActuality !== 'true') notFound()
  return <ActualityPage settings={settings} news={news} />
}

import { notFound } from 'next/navigation'
import { ServicesPage } from '@/components/site-interior-pages'
import { loadSiteSettings } from '@/lib/site-settings'

export const metadata = { title: 'Servicios | Carolina de Orta', description: 'Asesoramiento inmobiliario y económico para compradores, vendedores e inversores en Patagonia.' }
export const dynamic = 'force-dynamic'

export default async function ServicesRoute() {
  const settings = await loadSiteSettings()
  if (settings.showServices === 'false') notFound()
  return <ServicesPage settings={settings} />
}

import { AboutPage } from '@/components/site-interior-pages'
import { loadSiteSettings } from '@/lib/site-settings'

export const metadata = { title: 'Sobre mí | Carolina de Orta', description: 'Conocé a Carolina de Orta, Licenciada en Economía y Martillera Pública en San Martín de los Andes y Patagonia.' }
export const dynamic = 'force-dynamic'

export default async function AboutRoute() {
  const settings = await loadSiteSettings()
  return <AboutPage settings={settings} />
}

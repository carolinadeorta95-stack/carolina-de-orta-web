import { ContactPage } from '@/components/site-interior-pages'
import { loadSiteSettings } from '@/lib/site-settings'

export const metadata = { title: 'Contacto | Carolina de Orta', description: 'Contactá a Carolina de Orta por propiedades, ventas e inversiones en San Martín de los Andes y Patagonia.' }
export const dynamic = 'force-dynamic'

export default async function ContactRoute() {
  const settings = await loadSiteSettings()
  return <ContactPage settings={settings} />
}

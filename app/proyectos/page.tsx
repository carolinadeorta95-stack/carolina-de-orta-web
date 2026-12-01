import { ProjectsPage } from '@/components/site-interior-pages'
import { loadSiteSettings } from '@/lib/site-settings'

export const metadata = { title: 'Proyectos | Carolina de Orta', description: 'Desarrollos y oportunidades de inversión inmobiliaria en Patagonia.' }
export const dynamic = 'force-dynamic'

export default async function ProjectsRoute() {
  const settings = await loadSiteSettings()
  return <ProjectsPage settings={settings} />
}

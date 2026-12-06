import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { SiteHeader } from '@/components/site-header'
import { numberedKicker, sectionNumberFor } from '@/lib/section-numbering'
import { parseServices, serviceAnchor } from '@/lib/services'
import { SiteFooter } from '@/components/site-footer'
import { ContactInquiryForm } from '@/components/contact-inquiry-form'
import { WhatsAppFloat } from '@/components/whatsapp-float'

type Settings = Record<string, string | undefined>

type NewsItem = {
  id: string
  title: string
  excerpt: string | null
  category: string | null
  cover_image: string | null
  published_at: string | null
}

function parseImageList(value: string | undefined): string[] {
  try {
    const parsed: unknown = JSON.parse(value || '[]')
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : []
  } catch {
    return []
  }
}

function PageFrame({ children, settings }: { children: React.ReactNode; settings: Settings }) {
  return <main className="site-shell editorial-page"><SiteHeader brandName={settings.brandName} logoUrl={settings.logoUrl} propertiesLabel={settings.menuProperties} aboutLabel={settings.menuAbout} contactLabel={settings.menuContact} projectsLabel={settings.menuProjects} actualityLabel={settings.menuJournal} projectsVisible={settings.showProjects === 'true'} actualityVisible={settings.showActuality === 'true'} servicesLabel={settings.menuServices} servicesVisible={settings.showServices !== 'false'} propertiesVisible={settings.showProperties !== 'false'} aboutVisible={settings.showAbout !== 'false'} contactVisible={settings.showContact !== 'false'} /><div className="home-container max-w-6xl mx-auto px-6 md:px-12 editorial-page-content">{children}</div><WhatsAppFloat url={settings.showContact === 'false' ? undefined : settings.contactWhatsapp} /><SiteFooter copyright={settings.footerCopyright} role={settings.footerRole} href="/" /></main>
}

export function AboutPage({ settings }: { settings: Settings }) {
  const gallery = parseImageList(settings.aboutGalleryJson)
  const primaryImage = settings.aboutImageUrl || ''
  const images = [primaryImage, ...gallery].filter(Boolean)
  return <PageFrame settings={settings}>
    <section className="editorial-page-intro">
      <p className="section-kicker">{numberedKicker(settings.aboutPageKicker, sectionNumberFor(settings, 'sobre-mi'), 'SOBRE MÍ · PATAGONIA')}</p>
      <h1 className="section-title">{settings.aboutPageTitle || 'Una mirada profesional sobre el territorio.'}</h1>
      <p className="lead">{settings.aboutPageLead || 'Licenciada en Economía y Martillera Pública. Acompaño decisiones inmobiliarias en San Martín de los Andes y la Patagonia.'}</p>
    </section>
    <section className="editorial-about-grid" aria-label="Presentación profesional">
      {primaryImage && <div className="editorial-about-image"><Image src={primaryImage} alt="Retrato profesional de Carolina de Orta" fill sizes="(max-width: 700px) 100vw, 42vw" priority /></div>}
      <div className="editorial-copy"><p>{settings.aboutPageDescription || 'Mi trabajo combina análisis económico, conocimiento local y una escucha atenta para acompañar decisiones de compra, venta e inversión. San Martín de los Andes y la Patagonia son el territorio que estudio y habito.'}</p><p className="editorial-credentials">{settings.footerRole || 'LIC. EN ECONOMÍA · MARTILLERA PÚBLICA'}</p><Link className="text-link" href="/contacto">Hablemos <ArrowRight size={16} /></Link></div>
    </section>
    {images.length > 1 && <section className="editorial-gallery" aria-label="Galería de fotografías"><div className="section-kicker">GALERÍA</div><div className="editorial-gallery-grid">{images.map((url, index) => <div className="editorial-gallery-image" key={`${url}-${index}`}><Image src={url} alt={`Fotografía de Carolina de Orta ${index + 1}`} fill sizes="(max-width: 700px) 100vw, 33vw" /></div>)}</div></section>}
  </PageFrame>
}

export function ContactPage({ settings }: { settings: Settings }) {
  const contactEmail = settings.contactPageEmail || 'hola@carolinadeorta.com'
  const whatsapp = settings.contactWhatsapp || ''
  const instagram = settings.contactPageInstagram || ''
  const linkedin = settings.contactPageLinkedin || ''
  return <PageFrame settings={settings}>
    <section className="editorial-page-intro editorial-contact-intro">
      <p className="section-kicker">{numberedKicker(settings.contactPageKicker, sectionNumberFor(settings, 'contacto'), 'CONTACTO · SAN MARTÍN DE LOS ANDES')}</p>
      <h1 className="section-title">{settings.contactPageTitle || 'Hagamos lugar a una conversación.'}</h1>
      <p className="lead">{settings.contactPageDescription || 'Para consultas sobre propiedades, ventas e inversiones en Patagonia, escribime.'}</p>
    </section>
    <section className="editorial-contact-grid">
      <div className="editorial-contact-details">
        <div className="editorial-contact-links">
          <a href={`mailto:${contactEmail}`}><span>Email</span>{contactEmail}<ArrowRight size={16} /></a>
          {whatsapp && <a href={whatsapp} target="_blank" rel="noreferrer"><span>WhatsApp</span>{settings.contactPhone || 'Escribime directamente'}<ArrowRight size={16} /></a>}
          {instagram && <a href={instagram} target="_blank" rel="noreferrer"><span>Instagram</span>Ver perfil<ArrowRight size={16} /></a>}
          {linkedin && <a href={linkedin} target="_blank" rel="noreferrer"><span>LinkedIn</span>Ver perfil<ArrowRight size={16} /></a>}
        </div>
        {(settings.footerAddress || settings.professionalLicense || settings.footerRole) && <div className="editorial-professional-details"><p>{settings.footerRole || 'LIC. EN ECONOMÍA · MARTILLERA PÚBLICA'}</p>{settings.professionalLicense && <p>{settings.professionalLicense}</p>}{settings.footerAddress && <p>{settings.footerAddress}</p>}</div>}
      </div>
      <div className="editorial-contact-form"><p className="section-kicker">ESCRIBIME</p><ContactInquiryForm /></div>
    </section>
  </PageFrame>
}

export function ProjectsPage({ settings }: { settings: Settings }) {
  const images = parseImageList(settings.projectImagesJson)
  const image = images[0]
  return <PageFrame settings={settings}>
    <section className="editorial-page-intro">
      <p className="section-kicker">{numberedKicker(settings.projectsPageKicker, sectionNumberFor(settings, 'proyectos'), 'PROYECTOS · OPORTUNIDADES')}</p>
      <h1 className="section-title">{settings.projectsPageTitle || 'Ideas que toman forma.'}</h1>
      <p className="lead">{settings.projectsPageDescription || 'Desarrollos seleccionados y oportunidades para invertir en un territorio con identidad, crecimiento y horizonte.'}</p>
    </section>
    {image && <div className="editorial-project-image"><Image src={image} alt="Proyecto inmobiliario en Patagonia" fill sizes="100vw" priority /></div>}
    {images.length > 1 && <section className="editorial-gallery" aria-label="Galería de proyectos"><div className="editorial-gallery-grid">{images.slice(1).map((url, index) => <div className="editorial-gallery-image" key={`${url}-${index}`}><Image src={url} alt={`Imagen del proyecto ${index + 2}`} fill sizes="(max-width: 700px) 100vw, 33vw" /></div>)}</div></section>}
    <p className="editorial-page-cta"><Link className="text-link" href="/contacto">{settings.projectsPageCta || 'Conocer proyectos'} <ArrowRight size={16} /></Link></p>
  </PageFrame>
}

export function ServicesPage({ settings }: { settings: Settings }) {
  const services = parseServices(settings.servicesJson)
  return <PageFrame settings={settings}>
    <section className="editorial-page-intro">
      <p className="section-kicker">{numberedKicker(settings.servicesPageKicker, sectionNumberFor(settings, 'servicios'), 'SERVICIOS · ASESORAMIENTO')}</p>
      <h1 className="section-title">{settings.servicesPageTitle || 'Acompañamiento profesional.'}</h1>
      <p className="lead">{settings.servicesPageDescription || 'Acompaño decisiones de compra, venta e inversión con análisis económico y conocimiento del territorio.'}</p>
    </section>
    {services.length ? <section className="grid grid-cols-1 items-stretch gap-8 md:grid-cols-2 lg:grid-cols-3" aria-label="Listado de servicios">{services.map((service) => <article id={serviceAnchor(service)} className="flex min-w-0 scroll-mt-24 flex-col overflow-hidden border border-neutral-200 bg-white" key={service.id}><div className="relative aspect-[4/3] overflow-hidden bg-neutral-200">{service.image && <Image src={service.image} alt={service.title} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" />}</div><div className="flex flex-1 flex-col gap-4 p-6"><h2 className="break-words text-lg font-normal leading-snug tracking-tight hyphens-none md:text-xl">{service.title}</h2><p className="leading-relaxed text-neutral-600">{service.description}</p><Link className="text-link mt-auto text-sm" href={service.ctaUrl}>{service.ctaLabel} <ArrowRight size={16} /></Link></div></article>)}</section> : <p className="editorial-empty">Próximamente, nuevos servicios.</p>}
  </PageFrame>
}

export function ActualityPage({ settings, news }: { settings: Settings; news: NewsItem[] }) {
  return <PageFrame settings={settings}>
    <section className="editorial-page-intro">
      <p className="section-kicker">{numberedKicker(settings.journalPageKicker, sectionNumberFor(settings, 'actualidad'), 'ACTUALIDAD · MERCADO · TERRITORIO')}</p>
      <h1 className="section-title">{settings.journalPageTitle || 'Notas sobre el territorio.'}</h1>
      <p className="lead">{settings.journalPageDescription || 'Análisis y novedades sobre el mercado inmobiliario y la vida en Patagonia.'}</p>
    </section>
    {news.length ? <section className="editorial-news-grid" aria-label="Publicaciones de actualidad">{news.map((item) => <article className="editorial-news-card" key={item.id}>{item.cover_image && <div className="editorial-news-image"><Image src={item.cover_image} alt={item.title} fill sizes="(max-width: 700px) 100vw, 50vw" /></div>}<div className="editorial-news-copy"><p className="eyebrow">{item.category || 'Actualidad'}{item.published_at && ` · ${new Date(item.published_at).toLocaleDateString('es-AR')}`}</p><h2>{item.title}</h2>{item.excerpt && <p>{item.excerpt}</p>}</div></article>)}</section> : <p className="editorial-empty">Próximamente, nuevas notas sobre el territorio.</p>}
  </PageFrame>
}

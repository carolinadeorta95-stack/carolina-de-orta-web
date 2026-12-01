import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { ContactInquiryForm } from '@/components/contact-inquiry-form'

type NavigationSettings = {
  brandName?: string
  logoUrl?: string
  menuProperties?: string
  menuProjects?: string
  menuJournal?: string
  menuAbout?: string
  menuContact?: string
  showProjects?: string
  showActuality?: string
}

type NewsItem = {
  id: string
  title: string
  excerpt: string | null
  category: string | null
  cover_image: string | null
  published_at: string | null
}

function PageFrame({ children, settings }: { children: React.ReactNode; settings: NavigationSettings & { footerBrand?: string; footerRole?: string } }) {
  return <main className="site-shell editorial-page"><SiteHeader brandName={settings.brandName} logoUrl={settings.logoUrl} propertiesLabel={settings.menuProperties} aboutLabel={settings.menuAbout} contactLabel={settings.menuContact} projectsLabel={settings.menuProjects} actualityLabel={settings.menuJournal} projectsVisible={settings.showProjects === 'true'} actualityVisible={settings.showActuality === 'true'} /><div className="home-container max-w-6xl mx-auto px-6 md:px-12 editorial-page-content">{children}</div><SiteFooter brand={settings.footerBrand} role={settings.footerRole} href="/" /></main>
}

export function AboutPage({ settings }: { settings: NavigationSettings & Record<string, string | undefined> }) {
  const gallery = (() => { try { return JSON.parse(settings.aboutGalleryJson || '[]') as string[] } catch { return [] } })()
  const primaryImage = settings.aboutImageUrl || ''
  const images = [primaryImage, ...gallery].filter(Boolean)
  return <PageFrame settings={settings}>
    <section className="editorial-page-intro">
      <p className="section-kicker">{settings.aboutPageKicker || 'SOBRE MÍ · PATAGONIA'}</p>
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

export function ContactPage({ settings }: { settings: NavigationSettings & Record<string, string | undefined> }) {
  const contactEmail = settings.contactEmail || 'hola@carolinadeorta.com'
  const whatsapp = settings.contactWhatsapp || settings.whatsappUrl || ''
  const instagram = settings.contactInstagram || settings.instagramUrl || ''
  const linkedin = settings.contactLinkedin || settings.linkedinUrl || ''
  return <PageFrame settings={settings}>
    <section className="editorial-page-intro editorial-contact-intro">
      <p className="section-kicker">CONTACTO · SAN MARTÍN DE LOS ANDES</p>
      <h1 className="section-title">{settings.contactPageTitle || 'Hagamos lugar a una conversación.'}</h1>
      <p className="lead">{settings.contactPageDescription || settings.contactDescription || 'Para consultas sobre propiedades, ventas e inversiones en Patagonia, escribime.'}</p>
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

export function ProjectsPage({ settings }: { settings: NavigationSettings & Record<string, string | undefined> }) {
  const images = (() => { try { return JSON.parse(settings.projectImagesJson || '[]') as string[] } catch { return [] } })()
  const image = images[0] || settings.projectImageUrl
  return <PageFrame settings={settings}>
    <section className="editorial-page-intro">
      <p className="section-kicker">{settings.projectsKicker || 'PROYECTOS · OPORTUNIDADES'}</p>
      <h1 className="section-title">{settings.projectsTitle || 'Ideas que toman forma.'}</h1>
      <p className="lead">{settings.projectsDescription || 'Desarrollos seleccionados y oportunidades para invertir en un territorio con identidad, crecimiento y horizonte.'}</p>
    </section>
    {image && <div className="editorial-project-image"><Image src={image} alt="Proyecto inmobiliario en Patagonia" fill sizes="100vw" priority /></div>}
    {images.length > 1 && <section className="editorial-gallery" aria-label="Galería de proyectos"><div className="editorial-gallery-grid">{images.slice(1).map((url, index) => <div className="editorial-gallery-image" key={`${url}-${index}`}><Image src={url} alt={`Imagen del proyecto ${index + 2}`} fill sizes="(max-width: 700px) 100vw, 33vw" /></div>)}</div></section>}
    <p className="editorial-page-cta"><Link className="text-link" href="/contacto">{settings.projectsCta || 'Conocer proyectos'} <ArrowRight size={16} /></Link></p>
  </PageFrame>
}

export function ActualityPage({ settings, news }: { settings: NavigationSettings & Record<string, string | undefined>; news: NewsItem[] }) {
  return <PageFrame settings={settings}>
    <section className="editorial-page-intro">
      <p className="section-kicker">{settings.journalKicker || 'ACTUALIDAD · MERCADO · TERRITORIO'}</p>
      <h1 className="section-title">{settings.journalTitle || 'Notas sobre el territorio.'}</h1>
      <p className="lead">{settings.journalDescription || 'Análisis y novedades sobre el mercado inmobiliario y la vida en Patagonia.'}</p>
    </section>
    {news.length ? <section className="editorial-news-grid" aria-label="Publicaciones de actualidad">{news.map((item) => <article className="editorial-news-card" key={item.id}>{item.cover_image && <div className="editorial-news-image"><Image src={item.cover_image} alt={item.title} fill sizes="(max-width: 700px) 100vw, 50vw" /></div>}<div className="editorial-news-copy"><p className="eyebrow">{item.category || 'Actualidad'}{item.published_at && ` · ${new Date(item.published_at).toLocaleDateString('es-AR')}`}</p><h2>{item.title}</h2>{item.excerpt && <p>{item.excerpt}</p>}</div></article>)}</section> : <p className="editorial-empty">Próximamente, nuevas notas sobre el territorio.</p>}
  </PageFrame>
}

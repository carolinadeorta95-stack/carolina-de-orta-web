'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ArrowDown, ArrowRight, Play } from 'lucide-react'
import { WhatsAppFloat } from './whatsapp-float'
import { SiteHeader } from './site-header'
import { SiteFooter } from './site-footer'
import { InstagramIcon, LinkedinIcon } from './social-icons'
import { useEffect, useState } from 'react'
import { getSectionNumbers, numberedKicker, visibilityFromSettings } from '@/lib/section-numbering'
import { parseServices, serviceAnchor } from '@/lib/services'

type Property = {
  id?: string
  title: string
  location: string
  price: string | number
  area: string | number
  covered_area_m2?: number | null
  land_area_m2?: number | null
  description?: string | null
  status?: string | null
  operation_type?: string | null
  property_type?: string | null
  cover_image?: string | null
  featured?: boolean | null
}

type NewsItem = {
  id: string
  title: string
  excerpt: string | null
  category: string | null
  cover_image: string | null
  video_url: string | null
  media_type: string | null
  published_at: string | null
}

type DisplayProperty = {
  id?: string
  image: string
  type: string
  operation: string
  title: string
  location: string
  price: string | number
  area: string | number
  covered_area_m2?: number | null
  land_area_m2?: number | null
}

type SiteSettings = Record<string, string | undefined>

const fallbackProperties: DisplayProperty[] = [
  { image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=85', type: 'Casa', operation: 'Venta', title: 'Casa en Barrio Los Faldeos', location: 'San Martín de los Andes', price: 'USD 420.000', area: '186 m²' },
  { image: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=85', type: 'Departamento', operation: 'Venta', title: 'Refugio contemporáneo', location: 'Centro · San Martín de los Andes', price: 'USD 198.000', area: '72 m²' },
  { image: 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1200&q=85', type: 'Casa', operation: 'Venta', title: 'Patio de luz', location: 'Lago Lolog', price: 'USD 560.000', area: '224 m²' },
]

const journal = [
  { category: 'Mercado', title: 'Leer el territorio antes de invertir', date: '12.06.24', image: 'https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=1000&q=85' },
  { category: 'Análisis', title: 'Patagonia: señales de un mercado que cambia', date: '28.05.24', image: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1000&q=85' },
]

function displayHomePrice(value: string | number | null | undefined) {
  if (value === null || value === undefined) return '—'
  if (typeof value === 'number') return Number.isFinite(value) ? `USD ${value.toLocaleString('es-AR')}` : '—'
  const text = String(value).trim()
  return !text || text.toLowerCase().includes('nan') || text.toLowerCase().includes('undefined') ? 'Consultar precio' : text
}

export function SiteHome({ properties, news, settings }: { properties: Property[]; news?: NewsItem[]; settings?: SiteSettings }) {
  const heroGallery = (() => { try { return JSON.parse(settings?.heroImagesJson || '[]') as string[] } catch { return [] } })()
  const heroImages = heroGallery.length ? heroGallery : [settings?.heroImageUrl || 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=2200&q=90']
  const [heroIndex, setHeroIndex] = useState(0)
  useEffect(() => { if (heroImages.length < 2) return; const timer = window.setInterval(() => setHeroIndex((index) => (index + 1) % heroImages.length), 6000); return () => window.clearInterval(timer) }, [heroImages.length])
  const brandName = settings?.brandName || 'Carolina de Orta'
  const heroImage = heroImages[heroIndex]
  const heroTitle = settings?.heroTitle || 'Donde el territorio se vuelve decisión.'
  const heroDescription = settings?.heroDescription || 'Una mirada profesional sobre propiedades, proyectos e inversiones en Patagonia Argentina.'
  const introTitle = settings?.introTitle || 'Patagonia, con criterio.'
  const introLead = settings?.introLead || 'Soy Carolina de Orta, Licenciada en Economía y Martillera Pública. Acompaño decisiones inmobiliarias con análisis, conocimiento del territorio y una perspectiva de largo plazo.'
  const propertiesTitle = settings?.propertiesTitle || 'Espacios para habitar.'
  const projectsTitle = settings?.projectsTitle || 'Ideas que toman forma.'
  const projectsDescription = settings?.projectsDescription || 'Desarrollos seleccionados y oportunidades para invertir en un territorio con identidad, crecimiento y horizonte.'
  const journalTitle = settings?.journalTitle || 'Notas sobre el territorio.'
  const aboutTitle = settings?.aboutTitle || 'Una forma de mirar.'
  const aboutLead = settings?.aboutLead || 'La economía y el real estate se encuentran en una misma pregunta: ¿qué hace que un lugar tenga valor?'
  const aboutDescription = settings?.aboutDescription || 'Mi trabajo parte de escuchar, observar y traducir información compleja en decisiones claras. Con San Martín de los Andes y la Patagonia como territorio de estudio y pertenencia.'
  const contactTitle = settings?.contactTitle || 'Hagamos lugar a una conversación.'
  const contactDescription = settings?.contactDescription || 'Si estás pensando en comprar, vender o invertir en Patagonia, escribime.'
  const contactEmail = settings?.contactEmail || 'hola@carolinadeorta.com'
  const projectImage = settings?.homeProjectImageUrl || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=85'
  const aboutImage = settings?.homeAboutImageUrl || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=900&q=85'
  const propertyPool = settings?.homePropertiesMode === 'recientes'
    ? properties
    : properties.some((property) => property.featured) ? properties.filter((property) => property.featured) : properties
  const selectedProperties = propertyPool.slice(0, 3)
  const projectsVisible = settings?.showProjects === 'true'
  const actualityVisible = settings?.showActuality === 'true'
  const propertyShortcutsVisible = settings?.showPropertyShortcuts !== 'false'
  const saleShortcutLabel = settings?.propertiesSaleLabel || 'Venta'
  const rentShortcutLabel = settings?.propertiesRentLabel || 'Alquiler'
  const servicesVisible = settings?.showServices !== 'false'
  const propertiesVisible = settings?.showProperties !== 'false'
  const aboutVisible = settings?.showAbout !== 'false'
  const contactVisible = settings?.showContact !== 'false'
  const pageNumbers = getSectionNumbers(visibilityFromSettings(settings ?? {}))
  const sectionNumbers = { intro: pageNumbers.intro, properties: pageNumbers.propiedades, services: pageNumbers.servicios, projects: pageNumbers.proyectos, journal: pageNumbers.actualidad, about: pageNumbers['sobre-mi'], contact: pageNumbers.contacto }
  const homeServices = parseServices(settings?.servicesJson).filter((service) => service.featured && service.title).slice(0, 3)
  const servicesTitle = settings?.servicesTitle || 'Acompañamiento profesional.'
  const servicesDescription = settings?.servicesDescription || 'Asesoramiento inmobiliario y económico para compradores, vendedores e inversores en Patagonia.'
  const servicesCta = settings?.servicesCta || 'Explorar servicios'
  const displayProperties: DisplayProperty[] = selectedProperties.length > 0
    ? selectedProperties.map((property, index) => {
        const fallback = fallbackProperties[index % fallbackProperties.length]
        return {
          id: property.id,
          image: property.cover_image || fallback.image,
          type: property.property_type || fallback.type.split(' · ')[0],
          operation: property.operation_type || (/alquiler/i.test(property.status || '') ? 'Alquiler' : /venta/i.test(property.status || '') ? 'Venta' : fallback.type.split(' · ').pop() || 'Venta'),
          title: property.title,
          location: property.location,
          price: property.price,
          area: property.covered_area_m2 ?? property.land_area_m2 ?? property.area,
        }
      })
    : fallbackProperties
  return (
      <main className="site-shell home-page">
      <SiteHeader homePage brandName={brandName} logoUrl={settings?.logoUrl} propertiesLabel={settings?.menuProperties} aboutLabel={settings?.menuAbout} contactLabel={settings?.menuContact} projectsLabel={settings?.menuProjects} actualityLabel={settings?.menuJournal} projectsVisible={projectsVisible} actualityVisible={actualityVisible} servicesLabel={settings?.menuServices} servicesVisible={servicesVisible} propertiesVisible={propertiesVisible} aboutVisible={aboutVisible} contactVisible={contactVisible} />

      <section id="inicio" className="hero-section">
        <div className="hero-image"><Image src={heroImage} alt="Paisaje patagónico de montaña y lago" fill priority sizes="100vw" /></div>
        <div className="hero-overlay" />
        <div className="hero-copy home-container max-w-6xl mx-auto px-6 md:px-12"><p className="eyebrow light">{settings?.heroKicker || 'REAL ESTATE · ECONOMÍA · PATAGONIA'}</p><h1 className="text-4xl md:text-6xl">{heroTitle}</h1><p className="hero-description">{heroDescription}</p>{propertiesVisible && <a className="text-link light-link" href="#propiedades">{settings?.heroCta || 'Explorar propiedades'} <ArrowRight size={16} /></a>}</div>
        <div className="hero-index">01 <span>/</span> 04</div><a href="#intro" className="scroll-cue" aria-label="Continuar"><ArrowDown size={17} /></a>
      </section>

      <section id="intro" className="intro-section section-pad"><div className="home-container max-w-6xl mx-auto px-6 md:px-12"><div className="section-kicker">{numberedKicker(settings?.introKicker, sectionNumbers.intro, 'UNA MIRADA PROPIA')}</div><div className="intro-grid"><h2 className="section-title text-3xl md:text-5xl font-normal tracking-tight leading-[1.1]">{introTitle}</h2><div><p className="lead">{introLead}</p>{aboutVisible && <Link href="/sobre-mi" className="text-link">{settings?.introCta || 'Conocer más sobre mí'} <ArrowRight size={16} /></Link>}</div></div></div></section>

      {propertiesVisible && <section id="propiedades" className="properties-section section-pad gray-section"><div className="home-container max-w-6xl mx-auto px-6 md:px-12"><div className="section-heading"><div><div className="section-kicker">{numberedKicker(settings?.propertiesKicker, sectionNumbers.properties, 'PROPIEDADES')}</div><h2 className="section-title text-3xl md:text-5xl font-normal tracking-tight leading-[1.1]">{propertiesTitle}</h2></div><div className="property-actions"><a className="text-link" href="/propiedades">{settings?.propertiesCta || 'Ver todas'} <ArrowRight size={16} /></a>{propertyShortcutsVisible && <nav className="property-shortcuts" aria-label="Filtrar por operación"><a href="/propiedades?operacion=Venta">{saleShortcutLabel}</a><span aria-hidden="true">|</span><a href="/propiedades?operacion=Alquiler">{rentShortcutLabel}</a></nav>}</div></div><div className="property-grid">{displayProperties.map((property, index) => { const price = displayHomePrice(property.price); const area = typeof property.area === 'number' ? `${property.area} m²` : property.area; return <Link href={property.id ? `/propiedades/${property.id}` : '/propiedades'} className={index === 0 ? 'property-card featured' : 'property-card'} key={property.id || property.title}><div className="property-image"><Image src={property.image} alt={property.title} fill sizes="(max-width: 700px) 100vw, 33vw" /><span className="image-number">0{index + 1}</span></div><div className="property-meta"><p className="eyebrow">{property.type}<span aria-hidden="true"> · </span>{property.operation}</p><h3>{property.title}</h3><p>{property.location}</p><div className="property-bottom"><span>{price}</span><span>{area}</span></div></div></Link> })}</div></div></section>}

      {servicesVisible && <section id="servicios" className="services-section section-pad"><div className="home-container max-w-6xl mx-auto px-6 md:px-12"><div className="section-heading"><div><div className="section-kicker">{numberedKicker(settings?.servicesKicker, sectionNumbers.services, 'SERVICIOS')}</div><h2 className="section-title text-3xl md:text-5xl font-normal tracking-tight leading-[1.1]">{servicesTitle}</h2><p className="lead text-justify">{servicesDescription}</p></div><Link className="text-link" href="/servicios">{servicesCta} <ArrowRight size={16} /></Link></div>{homeServices.length > 0 && <ul className={homeServices.length === 1 ? 'inline-flex w-fit max-w-full' : `grid w-fit max-w-full items-stretch gap-6 ${homeServices.length === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-3'}`}>{homeServices.map((service) => <li key={service.id} className="min-w-0"><Link href={`/servicios#${serviceAnchor(service)}`} className="flex h-full items-center justify-center border border-neutral-200 bg-white p-6 text-center text-lg font-normal leading-snug tracking-tight transition-colors hover:border-neutral-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 md:text-xl"><span className="line-clamp-2 break-words hyphens-none">{service.title}</span></Link></li>)}</ul>}</div></section>}

      {projectsVisible && <section id="proyectos" className="projects-section section-pad"><div className="projects-layout home-container max-w-6xl mx-auto px-6 md:px-12"><div className="projects-copy"><div className="section-kicker light">{numberedKicker(settings?.projectsKicker, sectionNumbers.projects, 'PROYECTOS')}</div><h2 className="section-title text-3xl md:text-5xl font-normal tracking-tight leading-[1.1]">{projectsTitle}</h2><p>{projectsDescription}</p><Link className="text-link light-link" href="/proyectos">{settings?.projectsCta || 'Conocer proyectos'} <ArrowRight size={16} /></Link></div><div className="project-visual"><Image src={projectImage} alt="Arquitectura contemporánea integrada al paisaje" fill sizes="(max-width: 800px) 100vw, 50vw" /><div className="project-tag">01 <span>·</span> DESARROLLO</div></div></div></section>}

      {actualityVisible && <section id="actualidad" className="journal-section section-pad"><div className="home-container max-w-6xl mx-auto px-6 md:px-12"><div className="section-heading"><div><div className="section-kicker">{numberedKicker(settings?.journalKicker, sectionNumbers.journal, 'ACTUALIDAD')}</div><h2 className="section-title text-3xl md:text-5xl font-normal tracking-tight leading-[1.1]">{journalTitle}</h2></div><Link className="text-link" href="/actualidad">{settings?.journalCta || 'Ver actualidad'} <ArrowRight size={16} /></Link></div><div className="journal-grid">{(news?.length ? news : journal).map((item) => { const isNews = 'id' in item; const title = item.title; const category = item.category || 'Actualidad'; const image = 'cover_image' in item ? item.cover_image : item.image; const date = 'published_at' in item ? (item.published_at ? new Date(item.published_at).toLocaleDateString('es-AR') : '') : item.date; return <article className="journal-card" key={isNews ? item.id : item.title}><div className="journal-image">{image ? <Image src={image} alt={title} fill sizes="(max-width: 700px) 100vw, 50vw" /> : <div className="journal-image-empty" aria-hidden="true" />}{isNews && item.media_type === 'video' && <span className="play-mark"><Play size={14} fill="currentColor" /></span>}</div><div className="journal-info"><div><p className="eyebrow">{category}</p><h3>{title}</h3></div><span>{date}</span></div></article> })}</div></div></section>}

      {aboutVisible && <section id="sobre-mí" className="about-section section-pad bg-white border-t border-neutral-200/80"><div className="about-layout home-container max-w-6xl mx-auto px-6 md:px-12"><div className="about-image"><Image src={aboutImage} alt="Retrato editorial de Carolina de Orta" fill sizes="(max-width: 800px) 100vw, 35vw" /></div><div className="about-copy"><div className="section-kicker">{numberedKicker(settings?.aboutKicker, sectionNumbers.about, 'SOBRE MÍ')}</div><h2 className="section-title text-3xl md:text-5xl font-normal tracking-tight leading-[1.1]">{aboutTitle}</h2><p className="lead">{aboutLead}</p><p>{aboutDescription}</p><Link href="/contacto" className="text-link">{settings?.aboutCta || 'Hablemos'} <ArrowRight size={16} /></Link></div></div></section>}

      {contactVisible && <section id="contacto" className="contact-section section-pad"><div className="home-container max-w-6xl mx-auto px-6 md:px-12"><div className="section-kicker light">{numberedKicker(settings?.contactKicker, sectionNumbers.contact, 'CONTACTO')}</div><div className="contact-grid"><h2 className="section-title text-3xl md:text-5xl font-normal tracking-tight leading-[1.1]">{contactTitle}</h2><div><p>{contactDescription}</p><a href={`mailto:${contactEmail}`} className="contact-email">{contactEmail} <ArrowRight size={18} /></a><div className="socials">{settings?.contactInstagram && <a href={settings.contactInstagram} target="_blank" rel="noreferrer" aria-label="Instagram"><InstagramIcon /></a>}{settings?.contactLinkedin && <a href={settings.contactLinkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><LinkedinIcon /></a>}</div></div></div></div></section>}

      {contactVisible && <WhatsAppFloat url={settings?.contactWhatsapp} />}
      <SiteFooter copyright={settings?.footerCopyright} role={settings?.footerRole} credit={settings?.footerCredit || 'Volver arriba ↑'} href="#inicio" />
    </main>
  )
}

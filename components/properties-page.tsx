'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useMemo, useState } from 'react'
import { WhatsAppFloat } from './whatsapp-float'
import { SiteHeader } from './site-header'
import { getSectionNumbers, numberedKicker } from '@/lib/section-numbering'
import { SiteFooter } from './site-footer'

type Property = {
  id: string
  property_code?: string | null
  title: string
  location: string
  neighborhood?: string | null
  city?: string | null
  province?: string | null
  covered_area_m2?: number | null
  land_area_m2?: number | null
  price: string | number | null
  area: string | number | null
  status?: string | null
  operation_type?: string | null
  property_type?: string | null
  cover_image?: string | null
  bedrooms?: number | null
  featured?: boolean | null
}

type PropertyImage = { property_id: string; image_url: string; is_cover: boolean; sort_order: number }

function displayPrice(value: string | number | null | undefined) {
  if (value === null || value === undefined) return '—'
  const text = String(value).trim()
  return !text || text.toLowerCase().includes('nan') || text.toLowerCase().includes('undefined') ? 'Consultar precio' : text
}

function displayLocation(property: Property) {
  return Array.from(new Set([property.neighborhood, property.city, property.province, property.location].filter(Boolean).map((value) => String(value).trim()))).join(' · ')
}

function displayArea(value: string | number | null | undefined) {
  if (value === null || value === undefined || String(value).trim() === '') return '—'
  const text = String(value).trim()
  return /m²|m2/i.test(text) ? text : `${text} m²`
}

export function PropertiesPage({ properties, images, filterOptions, initialOperation = '', whatsappUrl, kicker, title, description, logoUrl, brandName, menuProperties, menuProjects, menuJournal, menuAbout, menuContact, projectsVisible, actualityVisible, servicesVisible = false, servicesLabel, aboutVisible = true, contactVisible = true, footerCopyright, footerRole, dataUnavailable = false }: { properties: Property[]; images: PropertyImage[]; filterOptions?: { operations: string[]; types: string[]; zones: string[] }; initialOperation?: string; whatsappUrl?: string; kicker?: string; title?: string; description?: string; logoUrl?: string; brandName?: string; menuProperties?: string; menuProjects?: string; menuJournal?: string; menuAbout?: string; menuContact?: string; projectsVisible?: boolean; actualityVisible?: boolean; servicesVisible?: boolean; servicesLabel?: string; footerCopyright?: string; footerRole?: string; dataUnavailable?: boolean; aboutVisible?: boolean; contactVisible?: boolean }) {
  const [operation, setOperation] = useState(initialOperation)
  const [type, setType] = useState('')
  const [zone, setZone] = useState('')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const operations = filterOptions?.operations?.length ? filterOptions.operations : ['Venta', 'Alquiler']
  const types = filterOptions?.types?.length ? filterOptions.types : Array.from(new Set(properties.map((property) => property.property_type).filter(Boolean) as string[]))
  const zones = filterOptions?.zones?.length ? filterOptions.zones : Array.from(new Set(properties.map((property) => property.location).filter(Boolean)))
  const filteredProperties = useMemo(() => properties.filter((property) => {
    const numericPrice = Number(String(property.price ?? '').replace(/[^0-9.,-]/g, '').replace(/\\.(?=.*\\.)/g, '').replace(',', '.'))
    return (!operation || property.operation_type === operation) && (!type || property.property_type === type) && (!zone || property.location === zone) && (!minPrice || (Number.isFinite(numericPrice) && numericPrice >= Number(minPrice))) && (!maxPrice || (Number.isFinite(numericPrice) && numericPrice <= Number(maxPrice)))
  }), [properties, operation, type, zone, minPrice, maxPrice])
  const visibleProperties = useMemo(
    () => filteredProperties.filter((property) => property.cover_image || images.some((image) => image.property_id === property.id)),
    [filteredProperties, images],
  )

  return (
    <main className="site-shell properties-page">
      <SiteHeader brandName={brandName} logoUrl={logoUrl} propertiesLabel={menuProperties} projectsLabel={menuProjects} actualityLabel={menuJournal} aboutLabel={menuAbout} contactLabel={menuContact} projectsVisible={projectsVisible} actualityVisible={actualityVisible} servicesLabel={servicesLabel} servicesVisible={servicesVisible} aboutVisible={aboutVisible} contactVisible={contactVisible} contentLayout="listing" />
      <section className="properties-page-intro section-pad"><div className="section-kicker">{numberedKicker(kicker, getSectionNumbers({ servicios: servicesVisible, proyectos: projectsVisible === true, actualidad: actualityVisible === true }).propiedades, 'PROPIEDADES')}</div><h1>{title || 'Espacios para habitar.'}</h1><p>{description || 'Propiedades seleccionadas en Patagonia.'}</p></section>
      <section className="property-filters section-pad" aria-label="Filtrar propiedades"><label>Operación<select value={operation} onChange={(event) => setOperation(event.target.value)}><option value="">Todas</option>{operations.map((item) => <option key={item}>{item}</option>)}</select></label><label>Tipo<select value={type} onChange={(event) => setType(event.target.value)}><option value="">Todos</option>{types.map((item) => <option key={item}>{item}</option>)}</select></label><label>Zona<select value={zone} onChange={(event) => setZone(event.target.value)}><option value="">Todas</option>{zones.map((item) => <option key={item}>{item}</option>)}</select></label><label>Precio mínimo<input inputMode="decimal" value={minPrice} onChange={(event) => setMinPrice(event.target.value)} /></label><label>Precio máximo<input inputMode="decimal" value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} /></label></section>
      <section className="properties-long-list section-pad gray-section" aria-label="Propiedades publicadas">
        {visibleProperties.map((property, index) => {
          const propertyImages = images.filter((image) => image.property_id === property.id).sort((a, b) => Number(b.is_cover) - Number(a.is_cover) || a.sort_order - b.sort_order)
          const image = propertyImages[0]?.image_url || property.cover_image
          if (!image) return null
          const type = [property.property_type, property.operation_type].filter(Boolean).join(' · ') || property.status || 'Propiedad'
          const area = [property.covered_area_m2, property.land_area_m2, property.area].find((value) => Number.parseFloat(String(value ?? '').replace(',', '.')) > 0)
          const bedroomCount = Number(property.bedrooms)
          const keyFacts = [bedroomCount > 0 ? `${bedroomCount} dorm` : null, area === undefined ? null : displayArea(area)].filter(Boolean).join(' · ')
          return <Link className="property-card property-long-card" href={`/propiedades/${property.id}`} key={property.id}><div className="property-image"><Image src={image} alt={property.title} fill sizes="(max-width: 700px) 100vw, 80vw" /><span className="image-number">{String(index + 1).padStart(2, '0')}</span>{property.featured && <span className="property-featured-badge">Destacada</span>}</div><div className="property-meta"><p className="eyebrow">{type}</p><h2>{property.title}</h2><p>{displayLocation(property)}</p><div className="property-bottom"><span>{displayPrice(property.price)}</span>{keyFacts && <span>{keyFacts}</span>}</div></div></Link>
        })}
        {!visibleProperties.length && <p className="properties-empty" role="status">{dataUnavailable ? 'No se pudo conectar con el catálogo de propiedades en este momento.' : 'No hay propiedades que coincidan con los filtros.'}</p>}
      </section>
      <WhatsAppFloat url={contactVisible ? whatsappUrl : undefined} />
      <SiteFooter copyright={footerCopyright} role={footerRole} />
    </main>
  )
}

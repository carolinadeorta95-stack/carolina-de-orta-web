'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import { SITE_SECTION_VISIBILITY } from '@/lib/site-visibility'

type SiteHeaderProps = {
  homePage?: boolean
  brandName?: string
  logoUrl?: string
  propertiesLabel?: string
  aboutLabel?: string
  contactLabel?: string
}

export function SiteHeader({
  homePage = false,
  brandName = 'Carolina de Orta',
  logoUrl,
  propertiesLabel = 'Propiedades',
  aboutLabel = 'Sobre mí',
  contactLabel = 'Contacto',
}: SiteHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const sectionHref = (section: string) => homePage ? `#${section}` : `/#${section}`
  const navigationItems = [
    ...(SITE_SECTION_VISIBILITY.properties ? [{ label: propertiesLabel, href: homePage ? '#propiedades' : '/propiedades' }] : []),
    ...(SITE_SECTION_VISIBILITY.about ? [{ label: aboutLabel, href: sectionHref('sobre-mí') }] : []),
    ...(SITE_SECTION_VISIBILITY.contact ? [{ label: contactLabel, href: sectionHref('contacto') }] : []),
  ]

  return (
    <header className="site-header">
      <div className="home-container max-w-6xl mx-auto px-6 md:px-12">
        <Link className="brand" href={homePage ? '#inicio' : '/'} aria-label={`${brandName}, inicio`}>
          {logoUrl ? <Image className="brand-logo" src={logoUrl} alt={brandName} width={180} height={54} priority /> : <span>{brandName}</span>}
        </Link>
        <nav id="primary-navigation" className={`main-nav ml-auto whitespace-nowrap shrink-0${menuOpen ? ' is-open' : ''}`} aria-label="Navegación principal">
          {navigationItems.map(({ label, href }) => <Link key={label} href={href} onClick={() => setMenuOpen(false)}>{label}</Link>)}
        </nav>
        <button className="menu-toggle" type="button" aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'} aria-expanded={menuOpen} aria-controls="primary-navigation" onClick={() => setMenuOpen((open) => !open)}>
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
    </header>
  )
}

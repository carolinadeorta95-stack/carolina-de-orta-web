'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { Menu, X } from 'lucide-react'

type SiteHeaderProps = {
  homePage?: boolean
  brandName?: string
  logoUrl?: string
  propertiesLabel?: string
  aboutLabel?: string
  contactLabel?: string
  projectsLabel?: string
  actualityLabel?: string
  projectsVisible?: boolean
  actualityVisible?: boolean
  servicesLabel?: string
  servicesVisible?: boolean
  propertiesVisible?: boolean
  aboutVisible?: boolean
  contactVisible?: boolean
  contentLayout?: 'default' | 'listing' | 'detail'
}

export function SiteHeader({
  homePage = false,
  brandName = 'Carolina de Orta',
  logoUrl,
  propertiesLabel = 'Propiedades',
  aboutLabel = 'Sobre mí',
  contactLabel = 'Contacto',
  projectsLabel = 'Proyectos',
  actualityLabel = 'Actualidad',
  projectsVisible = false,
  actualityVisible = false,
  servicesLabel = 'Servicios',
  servicesVisible = false,
  propertiesVisible = true,
  aboutVisible = true,
  contactVisible = true,
  contentLayout = 'default',
}: SiteHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const navigationItems = [
    ...(!homePage ? [{ label: 'Inicio', href: '/' }] : []),
    ...(propertiesVisible ? [{ label: propertiesLabel, href: '/propiedades' }] : []),
    ...(servicesVisible ? [{ label: servicesLabel, href: '/servicios' }] : []),
    ...(projectsVisible ? [{ label: projectsLabel, href: '/proyectos' }] : []),
    ...(actualityVisible ? [{ label: actualityLabel, href: '/actualidad' }] : []),
    ...(aboutVisible ? [{ label: aboutLabel, href: '/sobre-mi' }] : []),
    ...(contactVisible ? [{ label: contactLabel, href: '/contacto' }] : []),
  ]

  const brandAndNavigation = (
    <>
      <Link className="brand" href="/" aria-label={`${brandName}, inicio`}>
        {logoUrl ? <Image className="brand-logo" src={logoUrl} alt={brandName} width={180} height={54} priority /> : <span>{brandName}</span>}
      </Link>
      <nav id="primary-navigation" className={`main-nav ml-auto whitespace-nowrap shrink-0${menuOpen ? ' is-open' : ''}`} aria-label="Navegación principal">
        {navigationItems.map(({ label, href }) => <Link key={label} href={href} onClick={() => setMenuOpen(false)}>{label}</Link>)}
      </nav>
      <button className="menu-toggle" type="button" aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'} aria-expanded={menuOpen} aria-controls="primary-navigation" onClick={() => setMenuOpen((open) => !open)}>
        {menuOpen ? <X size={20} /> : <Menu size={20} />}
      </button>
    </>
  )

  if (contentLayout === 'default') {
    return (
      <header className="site-header">
        <div className="home-container max-w-6xl mx-auto px-6 md:px-12">{brandAndNavigation}</div>
      </header>
    )
  }

  return (
    <header className="site-header">
      <div className="section-pad site-header-frame">
        <div className={contentLayout === 'detail' ? 'property-detail-container site-header-row' : 'site-header-row'}>{brandAndNavigation}</div>
      </div>
    </header>
  )
}

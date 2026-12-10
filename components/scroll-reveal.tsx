'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

const REVEAL_TARGETS = '.site-shell section:not(.hero-section)'
const PHOTO_SELECTOR = '.hero-image, .property-image'

export function ScrollReveal() {
  const pathname = usePathname()

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return

    const sections = Array.from(document.querySelectorAll<HTMLElement>(REVEAL_TARGETS)).filter(
      (section) => !section.querySelector(PHOTO_SELECTOR),
    )

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        }
      },
      { threshold: 0.12 },
    )

    for (const section of sections) {
      section.classList.add('reveal-ready')
      observer.observe(section)
    }

    return () => observer.disconnect()
  }, [pathname])

  return null
}

type SiteFooterProps = {
  brand?: string
  role?: string
  credit?: string
  href?: string
}

export function SiteFooter({
  brand = 'CAROLINA DE ORTA',
  role = 'LIC. EN ECONOMÍA · MARTILLERA PÚBLICA',
  credit = 'Volver al inicio ↑',
  href = '/',
}: SiteFooterProps) {
  return (
    <footer className="site-footer">
      <div className="home-container max-w-6xl mx-auto px-6 md:px-12">
        <span className="site-footer-brand">© {new Date().getFullYear()} {brand}</span>
        <span className="site-footer-role">{role}</span>
        <a className="site-footer-link" href={href}>{credit}</a>
      </div>
    </footer>
  )
}

type SiteFooterProps = {
  copyright?: string
  role?: string
  credit?: string
  href?: string
}

const defaultCopyright = `© ${new Date().getFullYear()} CAROLINA DE ORTA`
const defaultRole = 'LIC. EN ECONOMÍA · MARTILLERA PÚBLICA'

export function SiteFooter({
  copyright,
  role,
  credit = 'Volver al inicio ↑',
  href = '/',
}: SiteFooterProps) {
  return (
    <footer className="site-footer">
      <div className="home-container max-w-6xl mx-auto px-6 md:px-12">
        <span className="site-footer-brand">{copyright || defaultCopyright}</span>
        <span className="site-footer-role">{role || defaultRole}</span>
        <a className="site-footer-link" href={href}>{credit}</a>
      </div>
    </footer>
  )
}

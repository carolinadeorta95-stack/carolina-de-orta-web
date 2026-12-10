export type Service = {
  id: string
  title: string
  description: string
  image: string
  featured: boolean
  ctaLabel: string
  ctaUrl: string
}

export const defaultServiceCtaLabel = 'CONSULTAR'
export const defaultServiceCtaUrl = '/contacto'

export function serviceAnchor(service: Pick<Service, 'id' | 'title'>) {
  const slug = service.title
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return slug || service.id
}

function safeServiceHref(value: unknown) {
  if (typeof value !== 'string' || !value) return defaultServiceCtaUrl
  const isInternalPath = value.startsWith('/') && !value.startsWith('//')
  return isInternalPath || value.startsWith('https://') ? value : defaultServiceCtaUrl
}

export function parseServices(value: string | undefined): Service[] {
  try {
    const parsed: unknown = JSON.parse(value || '[]')
    if (!Array.isArray(parsed)) return []
    return parsed.flatMap((item, index) => {
      if (!item || typeof item !== 'object') return []
      const record = item as Record<string, unknown>
      return [
        {
          id: typeof record.id === 'string' && record.id ? record.id : `service-${index}`,
          title: typeof record.title === 'string' ? record.title : '',
          description: typeof record.description === 'string' ? record.description : '',
          image: typeof record.image === 'string' ? record.image : '',
          featured: record.featured === true,
          ctaLabel: typeof record.ctaLabel === 'string' && record.ctaLabel ? record.ctaLabel : defaultServiceCtaLabel,
          ctaUrl: safeServiceHref(record.ctaUrl),
        },
      ]
    })
  } catch {
    return []
  }
}

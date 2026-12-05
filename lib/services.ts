export type Service = {
  id: string
  title: string
  description: string
  image: string
  featured: boolean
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
        },
      ]
    })
  } catch {
    return []
  }
}

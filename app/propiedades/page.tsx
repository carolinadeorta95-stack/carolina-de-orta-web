import { PropertiesPage } from '@/components/properties-page'
import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

type Property = {
  id: string
  property_code?: string | null
  title: string
  location: string
  price: string | number | null
  area: string | number | null
  covered_area_m2?: number | null
  land_area_m2?: number | null
  bedrooms?: number | null
  status?: string | null
  operation_type?: string | null
  property_type?: string | null
  cover_image?: string | null
  featured?: boolean | null
}

type PropertyImage = { property_id: string; image_url: string; is_cover: boolean; sort_order: number }

export default async function PropertiesRoute({ searchParams }: { searchParams: Promise<{ operacion?: string | string[] }> }) {
  const params = await searchParams
  const initialOperation = Array.isArray(params.operacion) ? params.operacion[0] || '' : params.operacion || ''
  const supabase = await createClient()
  const [{ data: properties }, { data: images }, { data: settings }] = await Promise.all([
    supabase.from('properties').select('id, property_code, title, location, price, area, covered_area_m2, land_area_m2, bedrooms, status, operation_type, property_type, cover_image, featured').eq('published', true).order('created_at', { ascending: false }),
    supabase.from('property_images').select('property_id, image_url, is_cover, sort_order').order('sort_order'),
    supabase.from('site_settings').select('key, value').in('key', ['propertyOperationsJson', 'propertyTypesJson', 'propertyZonesJson', 'contactWhatsapp', 'propertiesKicker', 'propertiesTitle', 'logoUrl']),
  ])
  const values = Object.fromEntries((settings ?? []).map(({ key, value }) => [key, value]))
  const coverByProperty = new Map((images ?? []).filter((image) => image.is_cover).map((image) => [image.property_id, image.image_url]))
  const syncedProperties = (properties ?? []).map((property) => ({ ...property, cover_image: coverByProperty.get(property.id) || property.cover_image }))
  const parseOptions = (value?: string) => { try { return JSON.parse(value || '[]') as string[] } catch { return [] } }
  return <PropertiesPage properties={syncedProperties as Property[]} images={(images ?? []) as PropertyImage[]} filterOptions={{ operations: parseOptions(values.propertyOperationsJson), types: parseOptions(values.propertyTypesJson), zones: parseOptions(values.propertyZonesJson) }} initialOperation={initialOperation} whatsappUrl={values.contactWhatsapp} kicker={values.propertiesKicker} title={values.propertiesTitle} logoUrl={values.logoUrl} />
}

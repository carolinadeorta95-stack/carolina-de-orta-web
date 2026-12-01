import { SiteHome } from '@/components/site-home'
import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

type Property = {
  id: string
  title: string
  location: string
  price: string | number
  area: string | number
  description: string | null
  status: string | null
  operation_type: string | null
  property_type: string | null
  cover_image: string | null
  featured: boolean | null
}

export type NewsItem = {
  id: string
  title: string
  excerpt: string | null
  content: string | null
  category: string | null
  cover_image: string | null
  video_url: string | null
  media_type: string | null
  published_at: string | null
}

type SiteSettings = {
  brandName?: string
  logoUrl?: string
  heroImageUrl?: string
  heroTitle?: string
  heroDescription?: string
  introTitle?: string; introLead?: string; introLink?: string; propertiesTitle?: string; propertiesLink?: string; projectsTitle?: string; projectsDescription?: string; projectsLink?: string; journalTitle?: string; journalLink?: string; aboutTitle?: string; aboutLead?: string; aboutDescription?: string; aboutImageUrl?: string; contactTitle?: string; contactDescription?: string; contactEmail?: string; instagramUrl?: string; linkedinUrl?: string; whatsappUrl?: string;   footerRole?: string
  heroImagesJson?: string
  heroKicker?: string
  heroCta?: string
  introKicker?: string; propertiesKicker?: string; projectsKicker?: string; journalKicker?: string; aboutKicker?: string; contactKicker?: string
  introCta?: string; propertiesCta?: string; projectsCta?: string; journalCta?: string; aboutCta?: string; projectImagesJson?: string;   menuProperties?: string; menuProjects?: string; menuJournal?: string; menuAbout?: string; menuContact?: string; contactInstagram?: string; contactLinkedin?: string; contactWhatsapp?: string; footerBrand?: string; footerAddress?: string; footerLegal?: string; footerCredit?: string; showProjects?: string; showActuality?: string

}

export default async function Page() {
  let properties: Property[] = []
  let news: NewsItem[] = []
  let propertyImages: { property_id: string; image_url: string; is_cover: boolean; sort_order: number }[] = []
  const settings: SiteSettings = {}

  try {
    const supabase = await createClient()
    const [{ data: propertyData, error: propertyError }, { data: propertyImageData }, { data: settingData, error: settingsError }, { data: newsData, error: newsError }] = await Promise.all([
      supabase.from('properties').select('id, title, location, price, area, description, status, operation_type, property_type, cover_image, covered_area_m2, land_area_m2, featured').eq('published', true).order('created_at', { ascending: false }),
      supabase.from('property_images').select('property_id, image_url, is_cover, sort_order').order('sort_order'),
      supabase.from('site_settings').select('key, value'),
      supabase.from('news').select('id, title, excerpt, content, category, cover_image, video_url, media_type, published_at').eq('status', 'published').order('published_at', { ascending: false }),
    ])

    if (propertyError) console.error('[v0] Properties load error:', propertyError.message)
    else properties = propertyData ?? []
    propertyImages = propertyImageData ?? []
    if (newsError) console.error('[v0] News load error:', newsError.message)
    else news = newsData ?? []
    if (settingsError) console.error('[v0] site_settings load error:', settingsError.message)

    const allowedKeys = new Set<keyof SiteSettings>(['brandName', 'logoUrl', 'heroImageUrl', 'heroTitle', 'heroDescription', 'introTitle', 'introLead', 'introLink', 'propertiesTitle', 'propertiesLink', 'projectsTitle', 'projectsDescription', 'projectsLink', 'journalTitle', 'journalLink', 'aboutTitle', 'aboutLead', 'aboutDescription', 'aboutImageUrl', 'contactTitle', 'contactDescription', 'contactEmail', 'instagramUrl', 'linkedinUrl', 'whatsappUrl', 'footerRole', 'heroImagesJson', 'heroKicker', 'heroCta', 'introKicker', 'propertiesKicker', 'projectsKicker', 'journalKicker', 'aboutKicker', 'contactKicker', 'introCta', 'propertiesCta', 'projectsCta', 'journalCta', 'aboutCta', 'projectImagesJson', 'menuProperties', 'menuProjects', 'menuJournal', 'menuAbout', 'menuContact', 'showProjects', 'showActuality', 'contactInstagram', 'contactLinkedin', 'contactWhatsapp', 'footerBrand', 'footerAddress', 'footerLegal', 'footerCredit'])
    for (const setting of settingData ?? []) {
      if (allowedKeys.has(setting.key as keyof SiteSettings)) settings[setting.key as keyof SiteSettings] = setting.value
    }
  } catch (error) {
    console.error('[v0] Public site data load error:', error)
  }

  const coverByProperty = new Map((propertyImages ?? []).filter((image) => image.is_cover).map((image) => [image.property_id, image.image_url]))
  const syncedProperties = properties.map((property) => ({ ...property, cover_image: coverByProperty.get(property.id) || property.cover_image }))
  return <SiteHome properties={syncedProperties} news={news} settings={settings} />
}

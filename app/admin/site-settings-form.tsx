'use client'

import { useRouter } from 'next/navigation'
import { ChangeEvent, FormEvent, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { uploadToMedia } from '@/lib/media-storage'
import { readSavedServicesJson, removeDroppedServiceImages } from '@/lib/services-storage'
import { getSectionNumbers, numberedKicker, SectionKey, stripKickerNumber, visibilityFromSettings } from '@/lib/section-numbering'
import { ServicesManager } from './services-manager'

type SiteSettings = Record<string, string>
type GalleryKey = 'heroImagesJson' | 'projectImagesJson' | 'aboutGalleryJson'
type PendingGalleryKey = 'projectImagesJson' | 'aboutGalleryJson'
type SingleImageKey = 'aboutImageUrl' | 'homeAboutImageUrl' | 'homeProjectImageUrl'
type PendingFileKey = SingleImageKey | PendingGalleryKey | 'journalCoverUrl' | 'journalVideoUrl'

export type CmsSection =
  | 'general'
  | 'portada'
  | 'introduccion'
  | 'home-propiedades'
  | 'home-servicios'
  | 'home-proyectos'
  | 'home-actualidad'
  | 'home-sobre-mi'
  | 'home-contacto'
  | 'page-propiedades'
  | 'page-servicios'
  | 'page-proyectos'
  | 'page-actualidad'
  | 'page-sobre-mi'
  | 'page-contacto'

export const homeSidebarSections: [CmsSection, string][] = [
  ['portada', 'PORTADA'],
  ['introduccion', 'INTRODUCCIÓN'],
  ['home-propiedades', 'PROPIEDADES'],
  ['home-servicios', 'SERVICIOS'],
  ['home-proyectos', 'PROYECTOS'],
  ['home-actualidad', 'ACTUALIDAD'],
  ['home-sobre-mi', 'SOBRE MÍ'],
  ['home-contacto', 'CONTACTO'],
]

export const pageSidebarSections: [CmsSection, string][] = [
  ['page-propiedades', 'PROPIEDADES'],
  ['page-servicios', 'SERVICIOS'],
  ['page-proyectos', 'PROYECTOS'],
  ['page-actualidad', 'ACTUALIDAD'],
  ['page-sobre-mi', 'SOBRE MÍ'],
  ['page-contacto', 'CONTACTO'],
]

const sectionLabels: Record<CmsSection, string> = {
  general: 'General / Visibilidad',
  portada: 'Portada',
  introduccion: 'Introducción',
  'home-propiedades': 'Página principal · Propiedades',
  'home-servicios': 'Página principal · Servicios',
  'home-proyectos': 'Página principal · Proyectos',
  'home-actualidad': 'Página principal · Actualidad',
  'home-sobre-mi': 'Página principal · Sobre mí',
  'home-contacto': 'Página principal · Contacto',
  'page-propiedades': 'Página /propiedades',
  'page-servicios': 'Página /servicios',
  'page-proyectos': 'Página /proyectos',
  'page-actualidad': 'Página /actualidad',
  'page-sobre-mi': 'Página /sobre-mi',
  'page-contacto': 'Página /contacto',
}

const sectionFields: Record<CmsSection, string[]> = {
  general: ['showProperties', 'showServices', 'showProjects', 'showActuality', 'showAbout', 'showContact', 'footerCopyright', 'footerRole'],
  portada: ['logoUrl', 'brandName', 'heroKicker', 'heroTitle', 'heroDescription', 'heroCta', 'heroImagesJson'],
  introduccion: ['introKicker', 'introTitle', 'introLead', 'introCta'],
  'home-propiedades': ['propertiesKicker', 'propertiesTitle', 'propertiesCta', 'showPropertyShortcuts', 'propertiesSaleLabel', 'propertiesRentLabel', 'homePropertiesMode'],
  'home-servicios': ['servicesKicker', 'servicesTitle', 'servicesDescription', 'servicesCta'],
  'home-proyectos': ['projectsKicker', 'projectsTitle', 'projectsDescription', 'projectsCta', 'homeProjectImageUrl'],
  'home-actualidad': ['journalKicker', 'journalTitle', 'journalCta'],
  'home-sobre-mi': ['aboutKicker', 'aboutTitle', 'aboutLead', 'aboutDescription', 'aboutCta', 'homeAboutImageUrl'],
  'home-contacto': ['contactKicker', 'contactTitle', 'contactDescription', 'contactEmail', 'contactInstagram', 'contactLinkedin'],
  'page-propiedades': ['propertiesPageKicker', 'propertiesPageTitle', 'propertiesPageDescription'],
  'page-servicios': ['servicesPageKicker', 'servicesPageTitle', 'servicesPageDescription', 'servicesJson'],
  'page-proyectos': ['projectsPageKicker', 'projectsPageTitle', 'projectsPageDescription', 'projectsPageCta', 'projectImagesJson'],
  'page-actualidad': ['journalPageKicker', 'journalPageTitle', 'journalPageDescription', 'journalCoverUrl', 'journalVideoUrl'],
  'page-sobre-mi': ['aboutPageKicker', 'aboutPageTitle', 'aboutPageLead', 'aboutPageDescription', 'aboutImageUrl', 'aboutGalleryJson'],
  'page-contacto': ['contactPageKicker', 'contactPageTitle', 'contactPageDescription', 'contactPageEmail', 'contactPageInstagram', 'contactPageLinkedin', 'contactWhatsapp', 'contactPhone', 'professionalLicense', 'footerAddress', 'footerLegal', 'footerCredit'],
}

const fieldLabels: Record<string, string> = {
  brandName: 'Nombre de marca',
  heroKicker: 'Bajada hero',
  heroTitle: 'Título hero',
  heroDescription: 'Descripción hero',
  heroCta: 'CTA hero',
  introKicker: 'Kicker',
  introTitle: 'Título',
  introLead: 'Presentación',
  introCta: 'CTA',
  propertiesKicker: 'Kicker',
  propertiesTitle: 'Título de sección',
  propertiesCta: 'Enlace "Ver todas"',
  propertiesSaleLabel: 'Acceso rápido "Venta"',
  propertiesRentLabel: 'Acceso rápido "Alquiler"',
  projectsKicker: 'Kicker',
  projectsTitle: 'Título',
  projectsDescription: 'Descripción',
  projectsCta: 'CTA',
  journalKicker: 'Kicker',
  journalTitle: 'Título',
  journalCta: 'CTA',
  aboutKicker: 'Kicker',
  aboutTitle: 'Título',
  aboutLead: 'Bajada',
  aboutDescription: 'Descripción',
  aboutCta: 'CTA',
  contactKicker: 'Kicker',
  contactTitle: 'Título',
  contactDescription: 'Descripción',
  contactEmail: 'Email',
  contactInstagram: 'Instagram (URL)',
  contactLinkedin: 'LinkedIn (URL)',
  propertiesPageKicker: 'Kicker',
  propertiesPageTitle: 'Título',
  propertiesPageDescription: 'Descripción',
  projectsPageKicker: 'Kicker',
  projectsPageTitle: 'Título',
  projectsPageDescription: 'Descripción',
  projectsPageCta: 'CTA',
  journalPageKicker: 'Kicker',
  journalPageTitle: 'Título',
  journalPageDescription: 'Descripción',
  aboutPageKicker: 'Kicker',
  aboutPageTitle: 'Título',
  aboutPageLead: 'Presentación',
  aboutPageDescription: 'Texto principal',
  contactPageKicker: 'Kicker',
  contactPageTitle: 'Título',
  contactPageDescription: 'Texto introductorio',
  contactPageEmail: 'Email',
  contactPageInstagram: 'Instagram (URL)',
  contactPageLinkedin: 'LinkedIn (URL)',
  contactWhatsapp: 'WhatsApp (URL) · botón flotante y página Contacto',
  contactPhone: 'Teléfono',
  professionalLicense: 'Matrícula / datos profesionales',
  footerCopyright: 'Texto izquierdo (pie de página)',
  footerRole: 'Texto central / profesional (pie de página y Sobre mí)',
  footerAddress: 'Dirección (pie de página)',
  footerLegal: 'Texto legal / leyenda (pie de página)',
  footerCredit: 'Crédito / enlace pie',
  servicesKicker: 'Kicker',
  servicesTitle: 'Título',
  servicesDescription: 'Bajada',
  servicesCta: 'Enlace "Ver servicios"',
  servicesPageKicker: 'Kicker',
  servicesPageTitle: 'Título',
  servicesPageDescription: 'Bajada',
}

const urlFields = new Set(['contactInstagram', 'contactLinkedin', 'contactPageInstagram', 'contactPageLinkedin', 'contactWhatsapp'])

const initialSettings: SiteSettings = {
  brandName: 'Carolina de Orta',
  logoUrl: '',
  heroKicker: 'REAL ESTATE · ECONOMÍA · PATAGONIA',
  heroTitle: 'Donde el territorio se vuelve decisión.',
  heroDescription: 'Una mirada profesional sobre propiedades, proyectos e inversiones en Patagonia Argentina.',
  heroCta: 'Explorar propiedades',
  heroImagesJson: '[]',
  introKicker: 'UNA MIRADA PROPIA',
  introTitle: 'Patagonia, con criterio.',
  introLead: 'Soy Carolina de Orta, Licenciada en Economía y Martillera Pública. Acompaño decisiones inmobiliarias con análisis, conocimiento del territorio y una perspectiva de largo plazo.',
  introCta: 'Conocer más sobre mí',
  propertiesKicker: 'PROPIEDADES',
  propertiesTitle: 'Espacios para habitar.',
  propertiesCta: 'Ver todas',
  homePropertiesMode: 'destacadas',
  showPropertyShortcuts: 'true',
  propertiesSaleLabel: 'Venta',
  propertiesRentLabel: 'Alquiler',
  projectsKicker: 'PROYECTOS',
  projectsTitle: 'Ideas que toman forma.',
  projectsDescription: 'Desarrollos seleccionados y oportunidades para invertir en un territorio con identidad, crecimiento y horizonte.',
  projectsCta: 'Conocer proyectos',
  homeProjectImageUrl: '',
  journalKicker: 'ACTUALIDAD',
  journalTitle: 'Notas sobre el territorio.',
  journalCta: 'Ver actualidad',
  aboutKicker: 'SOBRE MÍ',
  aboutTitle: 'Una forma de mirar.',
  aboutLead: 'La economía y el real estate se encuentran en una misma pregunta: ¿qué hace que un lugar tenga valor?',
  aboutDescription: 'Mi trabajo parte de escuchar, observar y traducir información compleja en decisiones claras. Con San Martín de los Andes y la Patagonia como territorio de estudio y pertenencia.',
  aboutCta: 'Hablemos',
  homeAboutImageUrl: '',
  contactKicker: 'CONTACTO',
  contactTitle: 'Hagamos lugar a una conversación.',
  contactDescription: 'Si estás pensando en comprar, vender o invertir en Patagonia, escribime.',
  contactEmail: 'hola@carolinadeorta.com',
  contactInstagram: '',
  contactLinkedin: '',
  propertiesPageKicker: 'PROPIEDADES',
  propertiesPageTitle: 'Espacios para habitar.',
  propertiesPageDescription: 'Propiedades seleccionadas en Patagonia.',
  projectsPageKicker: 'PROYECTOS · OPORTUNIDADES',
  projectsPageTitle: 'Ideas que toman forma.',
  projectsPageDescription: 'Desarrollos seleccionados y oportunidades para invertir en un territorio con identidad, crecimiento y horizonte.',
  projectsPageCta: 'Conocer proyectos',
  projectImagesJson: '[]',
  journalPageKicker: 'ACTUALIDAD · MERCADO · TERRITORIO',
  journalPageTitle: 'Notas sobre el territorio.',
  journalPageDescription: 'Análisis y novedades sobre el mercado inmobiliario y la vida en Patagonia.',
  journalCoverUrl: '',
  journalVideoUrl: '',
  aboutPageKicker: 'SOBRE MÍ · PATAGONIA',
  aboutPageTitle: 'Una mirada profesional sobre el territorio.',
  aboutPageLead: 'Licenciada en Economía y Martillera Pública. Acompaño decisiones inmobiliarias en San Martín de los Andes y la Patagonia.',
  aboutPageDescription: 'Mi trabajo combina análisis económico, conocimiento local y una escucha atenta para acompañar decisiones de compra, venta e inversión. San Martín de los Andes y la Patagonia son el territorio que estudio y habito.',
  aboutImageUrl: '',
  aboutGalleryJson: '[]',
  contactPageKicker: 'CONTACTO · SAN MARTÍN DE LOS ANDES',
  contactPageTitle: 'Hagamos lugar a una conversación.',
  contactPageDescription: 'Para consultas sobre propiedades, ventas e inversiones en Patagonia, escribime.',
  contactPageEmail: 'hola@carolinadeorta.com',
  contactPageInstagram: '',
  contactPageLinkedin: '',
  contactWhatsapp: '',
  contactPhone: '',
  professionalLicense: 'MAT. 155',
  footerCopyright: '© 2026 CAROLINA DE ORTA',
  footerRole: 'LIC. EN ECONOMÍA · MARTILLERA PÚBLICA',
  footerAddress: '',
  footerLegal: '',
  footerCredit: 'Volver arriba ↑',
  showProperties: 'true',
  showProjects: 'false',
  showActuality: 'false',
  showServices: 'true',
  showAbout: 'true',
  showContact: 'true',
  servicesKicker: 'SERVICIOS',
  servicesTitle: 'Acompañamiento profesional.',
  servicesDescription: 'Asesoramiento inmobiliario y económico para compradores, vendedores e inversores en Patagonia.',
  servicesCta: 'Explorar servicios',
  servicesPageKicker: 'SERVICIOS · ASESORAMIENTO',
  servicesPageTitle: 'Acompañamiento profesional.',
  servicesPageDescription: 'Acompaño decisiones de compra, venta e inversión con análisis económico y conocimiento del territorio.',
  servicesJson: '[]',
}

function parseImageList(value: string | undefined): string[] {
  try {
    const parsed: unknown = JSON.parse(value || '[]')
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : []
  } catch {
    return []
  }
}

function errorMessage(error: unknown) {
  if (error instanceof Error) return error.message
  if (typeof error === 'object' && error && 'message' in error) return String((error as { message: unknown }).message)
  return String(error)
}

function definedSettings(values: Record<string, string | undefined> | undefined): SiteSettings {
  return Object.fromEntries(Object.entries(values ?? {}).filter((entry): entry is [string, string] => typeof entry[1] === 'string'))
}

function withCleanKickers(values: SiteSettings): SiteSettings {
  return Object.fromEntries(
    Object.entries(values).map(([key, value]) => [key, key.endsWith('Kicker') ? stripKickerNumber(value) : value]),
  )
}

function isLongText(field: string) {
  return field.endsWith('Description') || field.endsWith('Lead')
}

async function upsertSetting(key: string, value: string) {
  const supabase = createClient()
  const { data: existing, error: lookupError } = await supabase.from('site_settings').select('id').eq('key', key).maybeSingle()
  if (lookupError) throw lookupError
  const result = existing
    ? await supabase.from('site_settings').update({ value }).eq('id', existing.id)
    : await supabase.from('site_settings').insert({ id: crypto.randomUUID(), key, value })
  if (result.error) throw result.error
}

export default function SiteSettingsForm({ initialValues, section }: { initialValues?: Record<string, string | undefined>; section: CmsSection }) {
  const router = useRouter()
  const [settings, setSettings] = useState<SiteSettings>(() => withCleanKickers({ ...initialSettings, ...definedSettings(initialValues) }))
  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [logoPreview, setLogoPreview] = useState(initialValues?.logoUrl ?? '')
  const [pendingFile, setPendingFile] = useState<{ key: PendingFileKey; file: File } | null>(null)
  const [pendingGallery, setPendingGallery] = useState<{ key: PendingGalleryKey; files: File[] } | null>(null)
  const [message, setMessage] = useState('')
  const sectionNumbers = getSectionNumbers(visibilityFromSettings(settings))
  const kickerSectionKeys: Partial<Record<string, SectionKey>> = {
    introKicker: 'intro',
    propertiesKicker: 'propiedades',
    propertiesPageKicker: 'propiedades',
    servicesKicker: 'servicios',
    servicesPageKicker: 'servicios',
    projectsKicker: 'proyectos',
    projectsPageKicker: 'proyectos',
    journalKicker: 'actualidad',
    journalPageKicker: 'actualidad',
    aboutKicker: 'sobre-mi',
    aboutPageKicker: 'sobre-mi',
    contactKicker: 'contacto',
    contactPageKicker: 'contacto',
  }

  const activeFields = sectionFields[section]
  const textFields = activeFields.filter((field) => field in fieldLabels)
  const valueOf = (field: string) => settings[field] ?? ''

  function update(field: string, value: string) {
    setSettings((current) => ({ ...current, [field]: value }))
    setMessage('')
  }

  function imageList(key: GalleryKey) {
    return parseImageList(settings[key])
  }

  function setImageList(key: GalleryKey, next: string[]) {
    update(key, JSON.stringify(next))
  }

  function removeImage(key: GalleryKey, index: number) {
    setImageList(key, imageList(key).filter((_, itemIndex) => itemIndex !== index))
  }

  function moveImage(key: GalleryKey, index: number, direction: -1 | 1) {
    const next = [...imageList(key)]
    const target = index + direction
    if (target < 0 || target >= next.length) return
    ;[next[index], next[target]] = [next[target], next[index]]
    setImageList(key, next)
  }

  function selectLogo(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    setLogoFile(file)
    setLogoPreview(URL.createObjectURL(file))
    setMessage('')
  }

  function selectPendingFile(key: PendingFileKey, event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setPendingFile({ key, file })
    setMessage('')
  }

  function selectPendingGallery(key: PendingGalleryKey, event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? [])
    event.target.value = ''
    if (!files.length) return
    setPendingGallery((current) => ({ key, files: [...(current?.key === key ? current.files : []), ...files] }))
    setMessage('')
  }

  async function addHeroImages(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? [])
    event.target.value = ''
    if (!files.length) return
    setMessage('Subiendo imágenes de portada...')
    try {
      const uploaded = await Promise.all(files.map((file) => uploadToMedia(file, 'hero-rotation')))
      const value = JSON.stringify([...imageList('heroImagesJson'), ...uploaded])
      await upsertSetting('heroImagesJson', value)
      setSettings((current) => ({ ...current, heroImagesJson: value }))
      setMessage(`${uploaded.length} imagen${uploaded.length === 1 ? '' : 'es'} agregada${uploaded.length === 1 ? '' : 's'} a la rotación.`)
    } catch (error) {
      setMessage(`Error subiendo imágenes: ${errorMessage(error)}`)
    }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('Guardando configuración...')

    const values: SiteSettings = { ...settings }
    try {
      if (pendingGallery) {
        const uploaded = await Promise.all(pendingGallery.files.map((file) => uploadToMedia(file, pendingGallery.key)))
        values[pendingGallery.key] = JSON.stringify([...parseImageList(values[pendingGallery.key]), ...uploaded])
      }
      if (pendingFile) values[pendingFile.key] = await uploadToMedia(pendingFile.file, pendingFile.key)
      if (logoFile) values.logoUrl = await uploadToMedia(logoFile, 'logo')
    } catch (error) {
      console.error('Storage upload error:', error)
      setMessage(`Error Storage: ${errorMessage(error)}`)
      return
    }

    const previousServicesJson = section === 'page-servicios' ? await readSavedServicesJson() : '[]'
    try {
      for (const key of sectionFields[section]) {
        await upsertSetting(key, key.endsWith('Kicker') ? stripKickerNumber(values[key] ?? '') : values[key] ?? '')
      }
    } catch (error) {
      console.error('site_settings save error:', error)
      setMessage(`Error site_settings: ${errorMessage(error)}`)
      return
    }

    if (section === 'page-servicios') {
      await removeDroppedServiceImages(previousServicesJson, values.servicesJson ?? '[]').catch((error) => console.error('[v0] Services image cleanup error:', error))
    }

    const savedKickers = Object.fromEntries(
      sectionFields[section].filter((key) => key.endsWith('Kicker')).map((key) => [key, stripKickerNumber(values[key] ?? '')]),
    )
    setSettings({ ...values, ...savedKickers })
    setLogoFile(null)
    setLogoPreview(values.logoUrl || '')
    setPendingFile(null)
    setPendingGallery(null)
    setMessage('Cambios guardados. Recargá el Preview para ver los cambios.')
    router.refresh()
  }

  function renderGalleryItems(key: GalleryKey, altLabel: string) {
    return (
      <div className="gallery-grid">
        {imageList(key).map((url, index) => (
          <div className="gallery-card" key={`${url}-${index}`}>
            <img src={url} alt={`${altLabel} ${index + 1}`} />
            <div>
              <button type="button" aria-label={`Mover ${altLabel.toLowerCase()} ${index + 1} hacia arriba`} onClick={() => moveImage(key, index, -1)}>↑</button>
              <button type="button" aria-label={`Mover ${altLabel.toLowerCase()} ${index + 1} hacia abajo`} onClick={() => moveImage(key, index, 1)}>↓</button>
              <button type="button" aria-label={`Eliminar ${altLabel.toLowerCase()} ${index + 1}`} onClick={() => removeImage(key, index)}>Eliminar</button>
            </div>
          </div>
        ))}
      </div>
    )
  }

  function renderSingleImage(key: SingleImageKey, label: string, hint: string) {
    const preview = valueOf(key)
    const isPending = pendingFile?.key === key
    return (
      <div className="admin-subsection">
        <label>
          {label}
          <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => selectPendingFile(key, event)} />
          <small className="admin-help">{hint}</small>
          {isPending && <small className="admin-help">Imagen lista. Se sube al guardar esta sección.</small>}
        </label>
        {preview && (
          <>
            <img className="admin-image-preview" src={preview} alt={label} />
            <button type="button" onClick={() => update(key, '')}>Eliminar imagen</button>
          </>
        )}
      </div>
    )
  }

  function renderGalleryUpload(key: PendingGalleryKey, uploadLabel: string) {
    return (
      <label className="dropzone">
        {uploadLabel}
        <input type="file" accept="image/*" multiple onChange={(event) => selectPendingGallery(key, event)} />
        {pendingGallery?.key === key && <small className="admin-help">{pendingGallery.files.length} imagen(es) lista(s). Se suben al guardar esta sección.</small>}
      </label>
    )
  }

  return (
    <section className="admin-panel">
      <div className="admin-panel-heading">
        <div>
          <p className="admin-eyebrow">CMS · {sectionLabels[section]}</p>
          <h2>{sectionLabels[section]}</h2>
        </div>
        <span className="admin-panel-note">Preparado para Supabase</span>
      </div>
      <form className="property-form" onSubmit={save}>
        {section === 'general' && (
          <>
          <div className="admin-visibility-options">
            <label className="admin-visibility-option">
              <span><strong>Propiedades</strong><small className="admin-help">Muestra la sección en la página principal, el enlace de navegación y la página /propiedades. Si está apagada, /propiedades no es accesible.</small></span>
              <input type="checkbox" checked={valueOf('showProperties') === 'true'} onChange={(event) => update('showProperties', String(event.target.checked))} />
            </label>
            <label className="admin-visibility-option">
              <span><strong>Servicios</strong><small className="admin-help">Muestra la sección en la página principal, el enlace de navegación y la página /servicios. Si está apagada, /servicios no es accesible.</small></span>
              <input type="checkbox" checked={valueOf('showServices') === 'true'} onChange={(event) => update('showServices', String(event.target.checked))} />
            </label>
            <label className="admin-visibility-option">
              <span><strong>Proyectos</strong><small className="admin-help">Muestra la sección en la página principal, el enlace de navegación y la página /proyectos. Si está apagada, /proyectos no es accesible.</small></span>
              <input type="checkbox" checked={valueOf('showProjects') === 'true'} onChange={(event) => update('showProjects', String(event.target.checked))} />
            </label>
            <label className="admin-visibility-option">
              <span><strong>Actualidad</strong><small className="admin-help">Muestra la sección en la página principal, el enlace de navegación y la página /actualidad. Si está apagada, /actualidad no es accesible.</small></span>
              <input type="checkbox" checked={valueOf('showActuality') === 'true'} onChange={(event) => update('showActuality', String(event.target.checked))} />
            </label>
            <label className="admin-visibility-option">
              <span><strong>Sobre mí</strong><small className="admin-help">Muestra la sección en la página principal, el enlace de navegación y la página /sobre-mi. Si está apagada, /sobre-mi no es accesible.</small></span>
              <input type="checkbox" checked={valueOf('showAbout') === 'true'} onChange={(event) => update('showAbout', String(event.target.checked))} />
            </label>
            <label className="admin-visibility-option">
              <span><strong>Contacto</strong><small className="admin-help">Muestra la sección en la página principal, el enlace de navegación y la página /contacto. Si está apagada, /contacto no es accesible.</small></span>
              <input type="checkbox" checked={valueOf('showContact') === 'true'} onChange={(event) => update('showContact', String(event.target.checked))} />
            </label>
          </div>
          <div className="admin-subsection">
            <h3>Pie de página (Footer)</h3>
            <p className="admin-help">Se muestra en todas las páginas del sitio. El enlace &quot;Volver arriba&quot; no cambia.</p>
          </div>
          </>
        )}

        {section === 'portada' && (
          <>
            <label>
              Logo
              <input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={selectLogo} />
              <small className="admin-help">Subir imagen a Media.</small>
              {logoPreview && <img className="admin-image-preview admin-logo-preview" src={logoPreview} alt="Vista previa del logo" />}
            </label>
            <div className="admin-subsection">
              <h3>Rotación de imágenes de portada</h3>
              <p className="admin-help">Se guardan al subirlas.</p>
            </div>
            <label className="hero-rotation-picker">
              + Agregar imagen
              <input type="file" accept="image/*" multiple onChange={addHeroImages} />
            </label>
            {renderGalleryItems('heroImagesJson', 'Imagen de portada')}
          </>
        )}

        {section === 'home-propiedades' && (
          <label>
            Propiedades mostradas en la página principal
            <select value={valueOf('homePropertiesMode')} onChange={(event) => update('homePropertiesMode', event.target.value)}>
              <option value="destacadas">Destacadas (o las más recientes si no hay destacadas)</option>
              <option value="recientes">Las más recientes</option>
            </select>
            <small className="admin-help">Se muestran hasta 3 propiedades publicadas.</small>
          </label>
        )}

        {section === 'home-propiedades' && (
          <div className="admin-visibility-options">
            <label className="admin-visibility-option">
              <span><strong>Accesos Venta | Alquiler</strong><small className="admin-help">Muestra los accesos rápidos debajo de &quot;Ver todas&quot; en la página principal. Siempre llevan a /propiedades filtrado por operación.</small></span>
              <input type="checkbox" checked={valueOf('showPropertyShortcuts') === 'true'} onChange={(event) => update('showPropertyShortcuts', String(event.target.checked))} />
            </label>
          </div>
        )}

        {section === 'home-proyectos' && renderSingleImage('homeProjectImageUrl', 'Imagen de la sección Proyectos', 'Solo afecta el bloque Proyectos de la página principal.')}

        {section === 'home-sobre-mi' && renderSingleImage('homeAboutImageUrl', 'Fotografía del bloque Sobre mí', 'Solo afecta el bloque Sobre mí de la página principal.')}

        {section === 'page-proyectos' && (
          <>
            <div className="admin-subsection">
              <h3>Imágenes de la página Proyectos</h3>
              <p className="admin-help">La primera imagen es la principal de la página.</p>
            </div>
            {renderGalleryUpload('projectImagesJson', 'Subir imágenes a Media')}
            {renderGalleryItems('projectImagesJson', 'Imagen de proyecto')}
          </>
        )}

        {section === 'page-sobre-mi' && (
          <>
            {renderSingleImage('aboutImageUrl', 'Fotografía principal de la página', 'Solo afecta la página /sobre-mi.')}
            <div className="admin-subsection">
              <h3>Galería de la página Sobre mí</h3>
              <p className="admin-help">Agregá, ordená o quitá fotografías adicionales.</p>
            </div>
            {renderGalleryUpload('aboutGalleryJson', 'Agregar fotografías')}
            {renderGalleryItems('aboutGalleryJson', 'Fotografía adicional')}
          </>
        )}

        {section === 'page-actualidad' && (
          <div className="admin-subsection">
            <h3>Publicaciones</h3>
            <p className="admin-help">Las notas se cargan en la tabla de actualidad. Imagen y video quedan preparados para cuando se conecte la publicación.</p>
            <label>Imagen de portada<input type="file" accept="image/*" onChange={(event) => selectPendingFile('journalCoverUrl', event)} /></label>
            <label>Video<input type="file" accept="video/*" onChange={(event) => selectPendingFile('journalVideoUrl', event)} /></label>
          </div>
        )}

        {textFields.map((field) => (
          <label key={field} className={field.endsWith('Title') ? 'full-field' : ''}>
            {fieldLabels[field]}
            {isLongText(field) ? (
              <textarea rows={4} value={valueOf(field)} onChange={(event) => update(field, event.target.value)} />
            ) : (
              <input
                type={urlFields.has(field) ? 'url' : 'text'}
                placeholder={urlFields.has(field) ? 'https://...' : undefined}
                value={valueOf(field)}
                onChange={(event) => update(field, event.target.value)}
              />
            )}
            {kickerSectionKeys[field] && sectionNumbers[kickerSectionKeys[field]] !== undefined && (
              <small className="admin-help">
                Vista previa: {numberedKicker(valueOf(field), sectionNumbers[kickerSectionKeys[field]], initialSettings[field] ?? '')}
              </small>
            )}
          </label>
        ))}

        {section === 'page-servicios' && <ServicesManager value={valueOf('servicesJson')} onChange={(next) => update('servicesJson', next)} />}

        <div className="form-actions">
          <button className="admin-button" type="submit">Guardar {sectionLabels[section]}</button>
          {message && <span className="admin-success">{message}</span>}
        </div>
      </form>
    </section>
  )
}

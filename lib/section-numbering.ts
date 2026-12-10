export const sectionOrder = ['intro', 'propiedades', 'servicios', 'proyectos', 'actualidad', 'sobre-mi', 'contacto'] as const

export type SectionKey = (typeof sectionOrder)[number]

type SettingsRecord = Record<string, string | undefined>

export function visibilityFromSettings(settings: SettingsRecord): Partial<Record<SectionKey, boolean>> {
  return {
    propiedades: settings.showProperties !== 'false',
    servicios: settings.showServices !== 'false',
    proyectos: settings.showProjects === 'true',
    actualidad: settings.showActuality === 'true',
    'sobre-mi': settings.showAbout !== 'false',
    contacto: settings.showContact !== 'false',
  }
}

export function getSectionNumbers(visibility: Partial<Record<SectionKey, boolean>>): Partial<Record<SectionKey, number>> {
  const numbers: Partial<Record<SectionKey, number>> = {}
  let position = 0
  for (const key of sectionOrder) {
    if (visibility[key] === false) continue
    position += 1
    numbers[key] = position
  }
  return numbers
}

export function sectionNumberFor(settings: SettingsRecord, key: SectionKey) {
  return getSectionNumbers(visibilityFromSettings(settings))[key]
}

export function stripKickerNumber(value: string) {
  return value.replace(/^\s*\d+\s*\/\s*/, '').trim()
}

export function numberedKicker(customValue: string | undefined, number: number | undefined, defaultLabel: string) {
  const label = (customValue ? stripKickerNumber(customValue) : '') || defaultLabel
  return number === undefined ? label : `${String(number).padStart(2, '0')} / ${label}`
}

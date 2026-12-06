'use client'

import { ChangeEvent, useState } from 'react'
import { uploadToMedia } from '@/lib/media-storage'
import { defaultServiceCtaLabel, defaultServiceCtaUrl, parseServices, type Service } from '@/lib/services'

type ServicesManagerProps = {
  value: string
  onChange: (next: string) => void
}

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : String(error)
}

export function ServicesManager({ value, onChange }: ServicesManagerProps) {
  const services = parseServices(value)
  const [uploadingId, setUploadingId] = useState<string | null>(null)
  const [status, setStatus] = useState('')

  function commit(next: Service[]) {
    onChange(JSON.stringify(next))
    setStatus('')
  }

  function addService() {
    commit([...services, { id: crypto.randomUUID(), title: '', description: '', image: '', featured: false, ctaLabel: defaultServiceCtaLabel, ctaUrl: defaultServiceCtaUrl }])
  }

  function patchService(id: string, changes: Partial<Service>) {
    commit(services.map((service) => (service.id === id ? { ...service, ...changes } : service)))
  }

  function moveService(index: number, direction: -1 | 1) {
    const target = index + direction
    if (target < 0 || target >= services.length) return
    const next = [...services]
    ;[next[index], next[target]] = [next[target], next[index]]
    commit(next)
  }

  function removeService(id: string) {
    commit(services.filter((service) => service.id !== id))
  }

  async function uploadServiceImage(service: Service, event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setUploadingId(service.id)
    setStatus('Subiendo imagen...')
    try {
      const url = await uploadToMedia(file, 'services')
      patchService(service.id, { image: url })
      setStatus('Imagen subida. Guardá la sección para publicarla.')
    } catch (error) {
      console.error('[v0] Service image upload error:', error)
      setStatus(`Error subiendo imagen: ${errorMessage(error)}`)
    } finally {
      setUploadingId(null)
    }
  }

  return (
    <div className="services-manager">
      <fieldset className="services-manager-list" disabled={uploadingId !== null}>
        {services.length === 0 && <p className="admin-help">Todavía no hay servicios. Sumá el primero.</p>}
        {services.map((service, index) => (
          <article className="admin-subsection" key={service.id}>
            <h3>Servicio {index + 1}</h3>
            <label>
              Imagen del servicio
              <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => uploadServiceImage(service, event)} />
              <small className="admin-help">Se sube a Media al elegirla. Si la quitás o reemplazás, la imagen anterior se elimina de Media al guardar.</small>
            </label>
            {service.image && (
              <>
                <img className="admin-image-preview" src={service.image} alt={`Imagen de ${service.title || `servicio ${index + 1}`}`} />
                <button type="button" onClick={() => patchService(service.id, { image: '' })}>Quitar imagen</button>
              </>
            )}
            <label>
              Título
              <input type="text" value={service.title} onChange={(event) => patchService(service.id, { title: event.target.value })} />
            </label>
            <label>
              Descripción
              <textarea rows={4} value={service.description} onChange={(event) => patchService(service.id, { description: event.target.value })} />
            </label>
            <label>
              Texto del enlace
              <input type="text" value={service.ctaLabel} onChange={(event) => patchService(service.id, { ctaLabel: event.target.value })} />
            </label>
            <label>
              Destino del enlace (ruta interna como /contacto o URL https)
              <input type="text" value={service.ctaUrl} onChange={(event) => patchService(service.id, { ctaUrl: event.target.value })} />
            </label>
            <label className="admin-checkbox-row">
              <input type="checkbox" checked={service.featured} onChange={(event) => patchService(service.id, { featured: event.target.checked })} />
              Destacar en la página principal
            </label>
            <div>
              <button type="button" aria-label={`Subir servicio ${index + 1}`} disabled={index === 0} onClick={() => moveService(index, -1)}>↑</button>
              <button type="button" aria-label={`Bajar servicio ${index + 1}`} disabled={index === services.length - 1} onClick={() => moveService(index, 1)}>↓</button>
              <button type="button" onClick={() => removeService(service.id)}>Eliminar servicio</button>
            </div>
          </article>
        ))}
      </fieldset>
      <button className="admin-button" type="button" onClick={addService}>+ SUMAR SERVICIO</button>
      {status && <small className="admin-help" role="status">{status}</small>}
    </div>
  )
}

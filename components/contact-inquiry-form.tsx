'use client'

import { FormEvent, useState } from 'react'

export function ContactInquiryForm() {
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setState('sending')
    const form = event.currentTarget
    const values = new FormData(form)
    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          name: values.get('name'),
          email: values.get('email'),
          phone: values.get('phone'),
          message: values.get('message'),
        }),
      })
      if (!response.ok) throw new Error('No se pudo enviar la consulta.')
      form.reset()
      setState('sent')
    } catch {
      setState('error')
    }
  }

  return (
    <form className="property-inquiry-form editorial-inquiry-form" onSubmit={submit}>
      <label htmlFor="contact-name">Nombre<input id="contact-name" name="name" autoComplete="name" required maxLength={120} /></label>
      <label htmlFor="contact-email">Email<input id="contact-email" name="email" type="email" autoComplete="email" required maxLength={200} /></label>
      <label htmlFor="contact-phone">Teléfono<input id="contact-phone" name="phone" type="tel" autoComplete="tel" maxLength={40} /></label>
      <label htmlFor="contact-message">Mensaje<textarea id="contact-message" name="message" required maxLength={2000} rows={5} /></label>
      <button className="property-inquiry-submit" type="submit" disabled={state === 'sending'}>{state === 'sending' ? 'Enviando…' : 'Enviar consulta'}</button>
      {state === 'sent' && <p role="status">Gracias. Tu consulta fue enviada correctamente.</p>}
      {state === 'error' && <p role="alert">No pudimos enviar la consulta. Intentá nuevamente.</p>}
    </form>
  )
}

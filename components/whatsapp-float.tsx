'use client'

function isSafeWhatsAppUrl(value?: string) {
  if (!value) return false
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && (url.hostname === 'wa.me' || url.hostname.endsWith('.whatsapp.com'))
  } catch {
    return false
  }
}

export function WhatsAppFloat({ url }: { url?: string }) {
  if (!isSafeWhatsAppUrl(url)) return null
  return <a className="whatsapp-float" href={url} target="_blank" rel="noreferrer" aria-label="Abrir conversación por WhatsApp"><svg aria-hidden="true" viewBox="0 0 32 32" width="28" height="28" fill="none"><path d="M16 3.5a12.4 12.4 0 0 0-10.6 18.8L4 28l5.9-1.5A12.4 12.4 0 1 0 16 3.5Z" stroke="currentColor" strokeWidth="2.1" strokeLinejoin="round"/><path d="M11.5 9.7c-.5-.5-1.1-.5-1.6-.1l-.8.8c-.6.6-.7 1.4-.4 2.2 1.5 3.8 4.5 6.8 8.3 8.3.8.3 1.7.2 2.2-.4l.8-.8c.4-.5.4-1.1-.1-1.6l-1.8-1.5c-.4-.3-.9-.3-1.3 0l-.9.7a11 11 0 0 1-2.8-2.8l.7-.9c.3-.4.3-.9 0-1.3l-1.5-1.8Z" fill="currentColor"/></svg></a>
}

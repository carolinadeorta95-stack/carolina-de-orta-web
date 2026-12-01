import { createClient } from '@/lib/supabase/server'

export async function loadSiteSettings(keys?: string[]) {
  try {
    const supabase = await createClient()
    let query = supabase.from('site_settings').select('key, value')
    if (keys?.length) query = query.in('key', keys)
    const { data, error } = await query
    if (error) {
      console.error('[v0] Site settings load error:', error.message)
      return {} as Record<string, string>
    }
    return Object.fromEntries((data ?? []).map(({ key, value }) => [key, value ?? ''])) as Record<string, string>
  } catch (error) {
    console.error('[v0] Site settings load error:', error)
    return {} as Record<string, string>
  }
}


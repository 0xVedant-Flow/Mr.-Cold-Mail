import { createClient as createSupabaseClient } from '@supabase/supabase-js'

/**
 * Supabase Admin client — uses SERVICE_ROLE key.
 * ONLY use in server-side API routes (never expose to client).
 * Bypasses Row Level Security.
 */
export function createAdminClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
}

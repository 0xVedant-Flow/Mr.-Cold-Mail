'use client'

import { createClient } from '@/lib/supabase/client'
import { useEffect, useRef } from 'react'
import { useAuthStore, UserProfile } from '@/stores/authStore'

/**
 * Drop this hook in your root layout or a top-level client component.
 * It syncs Supabase auth state → authStore on mount and listens for changes.
 */
export function useAuthSync() {
  const supabase = createClient()
  const { setUser, setProfile, logout } = useAuthStore()
  const initialized = useRef(false)

  useEffect(() => {
    const syncSession = async () => {
      const { data: { session } } = await supabase.auth.getSession()

      if (session?.user) {
        setUser({ id: session.user.id, email: session.user.email! })

        // Fetch profile
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single()

        if (profile) setProfile(profile as UserProfile)
      } else {
        logout()
      }
      initialized.current = true
    }

    syncSession()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (!initialized.current) return

        if (session?.user) {
          setUser({ id: session.user.id, email: session.user.email! })
          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single()
          if (profile) setProfile(profile as UserProfile)
        } else {
          logout()
        }
      }
    )

    return () => subscription.unsubscribe()
  }, [])
}

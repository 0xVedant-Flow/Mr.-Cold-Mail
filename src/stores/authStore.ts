import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface UserProfile {
  id: string
  email: string
  full_name: string | null
  company_name: string | null
  role_title: string | null
  avatar_url: string | null
  offer_text: string | null
  plan: 'free' | 'solo' | 'pro' | 'agency'
  leads_used: number
  leads_limit: number
  subscription_status: string | null
  stripe_customer_id: string | null
}

interface AuthState {
  user: { id: string; email: string } | null
  profile: UserProfile | null
  isAuthenticated: boolean
  setUser: (user: { id: string; email: string } | null) => void
  setProfile: (profile: UserProfile | null) => void
  logout: () => void
  // legacy support
  login: (user: { id: string; name: string; email: string; plan: string; initials: string }) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      profile: null,
      isAuthenticated: false,

      setUser: (user) =>
        set({ user, isAuthenticated: !!user }),

      setProfile: (profile) =>
        set({ profile }),

      logout: () =>
        set({ user: null, profile: null, isAuthenticated: false }),

      // legacy compat: old code calls login({ id, name, email, plan, initials })
      login: (legacyUser) =>
        set({
          user: { id: legacyUser.id, email: legacyUser.email },
          isAuthenticated: true,
        }),
    }),
    {
      name: 'coldmail-auth',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)

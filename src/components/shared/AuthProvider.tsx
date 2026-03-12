'use client'

import { useEffect } from 'react'
import { useAuthSync } from '@/hooks/useAuthSync'

/**
 * Thin client wrapper that activates the auth sync hook.
 * Placed in root layout so auth state is available app-wide.
 */
export default function AuthProvider({ children }: { children: React.ReactNode }) {
  useAuthSync()
  return <>{children}</>
}

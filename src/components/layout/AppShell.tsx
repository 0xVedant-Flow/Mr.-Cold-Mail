"use client"

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import Sidebar from "./Sidebar"
import TopBar from "./TopBar"
import { useAuthStore } from "@/stores/authStore"
import { useRouter, usePathname } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { useUIStore } from "@/stores/uiStore"
import { Toaster } from "@/components/ui/toaster"

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { user, login } = useAuthStore()
  const router = useRouter()
  const pathname = usePathname()
  const supabase = createClient()
  const [loading, setLoading] = React.useState(true)
  const isSidebarOpen = useUIStore((state) => state.isSidebarOpen)

  React.useEffect(() => {
    const fetchSession = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session) {
        router.push("/login")
        return
      }

      if (!user) {
        const name = session.user.user_metadata?.name || "User"
        login({
          id: session.user.id,
          email: session.user.email || "",
          name: name,
          plan: session.user.user_metadata?.plan || "Starter",
          initials: name.substring(0, 2).toUpperCase()
        })
      }
      setLoading(false)
    }

    fetchSession()

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT" || !session) {
        useAuthStore.getState().logout()
        router.push("/login")
      }
    })

    return () => {
      authListener.subscription.unsubscribe()
    }
  }, [supabase, router, login, user])

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0B0F1A]">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          className="w-8 h-8 rounded-full border-4 border-white/5 border-t-blue-500" 
        />
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-[#0B0F1A] overflow-hidden">
      <Sidebar />
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <TopBar />
        <main className="flex-1 overflow-y-auto p-8 relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="max-w-7xl mx-auto"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
      <Toaster />
    </div>
  )
}



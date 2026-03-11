"use client"
import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, FolderOpen, FileText, Settings, CreditCard, LogOut, Snowflake } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { cn } from '@/lib/utils'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

export default function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const { user, logout } = useAuthStore()
  const supabase = createClient()
  
  const handleLogout = async () => {
    await supabase.auth.signOut()
    logout()
    router.push('/login')
  }

  const navItems = [
    { name: 'Dashboard', icon: LayoutDashboard, route: '/dashboard' },
    { name: 'Campaigns', icon: FolderOpen, route: '/campaigns' },
    { name: 'Templates', icon: FileText, route: '/templates' },
    { name: 'Settings', icon: Settings, route: '/settings' },
    { name: 'Billing', icon: CreditCard, route: '/billing' },
  ]

  return (
    <aside className="hidden lg:flex flex-col w-[240px] h-full bg-navy-900 border-r border-white/5 flex-shrink-0">
      <div className="h-16 flex items-center px-5 border-b border-white/5 flex-shrink-0">
        <Snowflake className="w-5 h-5 text-blue-400 mr-2" />
        <span className="text-white text-[17px] font-bold font-heading">ColdCraft AI</span>
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname.startsWith(item.route)
          const Icon = item.icon
          
          return (
            <Link 
              key={item.route} 
              href={item.route}
              className={cn(
                "flex items-center px-3 py-3 h-11 rounded-lg transition-all text-sm font-medium",
                isActive 
                  ? "bg-blue-500/15 border-l-2 border-blue-500 text-white font-semibold" 
                  : "text-gray-400 hover:text-gray-100 hover:bg-white/5 border-l-2 border-transparent"
              )}
            >
              <Icon className={cn("w-5 h-5 mr-3", isActive ? "text-blue-500" : "")} />
              {item.name}
            </Link>
          )
        })}
      </nav>

      <div className="h-[72px] border-t border-white/5 flex items-center px-4 flex-shrink-0">
        <div className="w-9 h-9 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold text-sm shrink-0">
          {user?.initials || 'U'}
        </div>
        <div className="ml-3 flex-1 min-w-0">
          <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
          <span className="inline-block bg-blue-500 text-white text-[10px] uppercase font-bold tracking-wider rounded-full px-2 py-0.5 mt-0.5">
            {user?.plan}
          </span>
        </div>
        <button onClick={handleLogout} className="p-2 text-gray-500 hover:text-white transition-colors shrink-0">
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </aside>
  )
}

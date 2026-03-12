"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { 
  LayoutDashboard, 
  FolderOpen, 
  FileText, 
  BarChart3, 
  Settings, 
  CreditCard, 
  Users, 
  LogOut,
  Sparkles,
  ChevronLeft,
  ChevronRight
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { useUIStore } from "@/stores/uiStore"
import { useAuthStore } from "@/stores/authStore"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Campaigns", href: "/campaigns", icon: FolderOpen },
  { name: "Templates", href: "/templates", icon: FileText },
  { name: "Analytics", href: "/analytics", icon: BarChart3 },
  { name: "Team", href: "/team", icon: Users },
  { name: "Settings", href: "/settings", icon: Settings },
  { name: "Billing", href: "/billing", icon: CreditCard },
]

export default function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const { isSidebarOpen, toggleSidebar } = useUIStore()
  const { user, profile, logout } = useAuthStore()
  const displayName = profile?.full_name || user?.email || 'User'
  const initials = displayName.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2) || 'U'
  const planLabel = profile?.plan ? profile.plan.charAt(0).toUpperCase() + profile.plan.slice(1) : 'Free'
  const supabase = createClient()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    logout()
    router.push("/login")
  }

  return (
    <aside
      className={cn(
        "relative flex flex-col bg-[#111827] border-r border-white/5 transition-all duration-300 ease-in-out",
        isSidebarOpen ? "w-60" : "w-20"
      )}
    >
      <div className="flex items-center h-16 px-6 border-b border-white/5">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          {isSidebarOpen && (
            <span className="font-heading font-bold text-lg text-white truncate">
              Mr. Cold Mail
            </span>
          )}
        </div>
      </div>

      <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto">
        {navigation.map((item) => {
          const isActive = pathname.startsWith(item.href)
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "group flex items-center h-11 px-3 rounded-lg transition-all duration-200",
                isActive
                  ? "bg-blue-600/10 text-blue-400 font-semibold"
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              )}
            >
              <item.icon
                className={cn(
                  "flex-shrink-0 w-5 h-5 transition-colors",
                  isActive ? "text-blue-400" : "text-gray-400 group-hover:text-white",
                  isSidebarOpen ? "mr-3" : "mr-0"
                )}
              />
              {isSidebarOpen && <span className="truncate">{item.name}</span>}
              {!isSidebarOpen && (
                <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 whitespace-nowrap">
                  {item.name}
                </div>
              )}
            </Link>
          )
        })}
      </nav>

      <div className="p-4 border-t border-white/5 space-y-4">
        <div className={cn("flex items-center gap-3 overflow-hidden", isSidebarOpen ? "px-2" : "justify-center")}>
          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-bold">
            {initials}
          </div>
          {isSidebarOpen && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{displayName}</p>
              <p className="text-[10px] text-gray-500 uppercase tracking-wider font-bold truncate">
                {planLabel} Plan
              </p>
            </div>
          )}
        </div>
        
        <div className="flex flex-col gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            className={cn(
              "w-full justify-start text-gray-400 hover:text-red-400 hover:bg-red-400/10 h-10",
              !isSidebarOpen && "px-0 justify-center"
            )}
          >
            <LogOut className={cn("w-4 h-4", isSidebarOpen ? "mr-3" : "mr-0")} />
            {isSidebarOpen && <span>Sign Out</span>}
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            className="absolute top-1/2 -right-3 w-6 h-6 rounded-full bg-gray-900 border border-white/10 text-gray-400 hover:text-white translate-y-[-50%] z-50 md:flex hidden"
          >
            {isSidebarOpen ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
          </Button>
        </div>
      </div>
    </aside>
  )
}

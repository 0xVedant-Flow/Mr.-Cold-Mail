"use client"

import * as React from "react"
import { usePathname } from "next/navigation"
import { Search, Bell, ChevronDown, User, Settings, CreditCard, LogOut } from "lucide-react"
import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useAuthStore } from "@/stores/authStore"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"

export default function TopBar() {
  const pathname = usePathname()
  const router = useRouter()
  const { user, profile, logout } = useAuthStore()
  const displayName = profile?.full_name || user?.email || 'User'
  const initials = displayName.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2) || 'U'
  const supabase = createClient()

  // Format page title from pathname
  const pageTitle = pathname
    .split("/")
    .filter(Boolean)
    .pop()
    ?.split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ") || "Dashboard"

  const handleLogout = async () => {
    await supabase.auth.signOut()
    logout()
    router.push("/login")
  }

  return (
    <header className="h-16 flex items-center justify-between px-8 bg-[#0B0F1A]/80 backdrop-blur-md border-b border-white/5 sticky top-0 z-40">
      <div className="flex items-center gap-8 flex-1">
        <h1 className="text-xl font-heading font-bold text-white hidden md:block">
          {pageTitle}
        </h1>
        
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <Input 
            placeholder="Search campaigns, leads..." 
            className="pl-10 h-10 bg-white/5 border-white/5 focus-visible:ring-blue-500/50 text-sm"
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white relative">
          <Bell className="w-5 h-5" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-blue-500 rounded-full border-2 border-[#0B0F1A]" />
        </Button>

        <div className="w-[1px] h-6 bg-white/5 mx-1" />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="pl-1 pr-2 h-10 hover:bg-white/5 text-gray-300">
              <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold mr-2">
                {initials}
              </div>
              <span className="text-sm font-medium hidden sm:inline-block mr-1">
                {displayName.split(' ')[0]}
              </span>
              <ChevronDown className="w-4 h-4 opacity-50" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 bg-[#1F2937] border-white/10 text-gray-200">
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none text-white">{displayName}</p>
                <p className="text-xs leading-none text-gray-500">{user?.email}</p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-white/5" />
            <DropdownMenuItem onClick={() => router.push("/settings")} className="hover:bg-white/5 focus:bg-white/5 cursor-pointer">
              <User className="mr-2 h-4 w-4" />
              <span>Profile</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => router.push("/settings")} className="hover:bg-white/5 focus:bg-white/5 cursor-pointer">
              <Settings className="mr-2 h-4 w-4" />
              <span>Settings</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => router.push("/billing")} className="hover:bg-white/5 focus:bg-white/5 cursor-pointer">
              <CreditCard className="mr-2 h-4 w-4" />
              <span>Billing</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-white/5" />
            <DropdownMenuItem onClick={handleLogout} className="text-red-400 hover:text-red-400 hover:bg-red-400/5 focus:bg-red-400/5 cursor-pointer">
              <LogOut className="mr-2 h-4 w-4" />
              <span>Log out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}

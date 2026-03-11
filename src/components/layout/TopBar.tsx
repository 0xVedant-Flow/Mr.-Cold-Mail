"use client"
import React from 'react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { Plus } from 'lucide-react'

export default function TopBar() {
  const pathname = usePathname()
  
  const getPageTitle = () => {
    if (pathname.includes('/dashboard')) return 'Dashboard'
    if (pathname === '/campaigns/new') return 'New Campaign'
    if (pathname.includes('/campaigns')) return 'Campaigns'
    if (pathname.includes('/templates')) return 'Templates'
    if (pathname.includes('/settings')) return 'Settings'
    if (pathname.includes('/billing')) return 'Billing'
    if (pathname.includes('/team')) return 'Team Members'
    return 'ColdCraft AI'
  }

  const renderActions = () => {
    if (pathname.includes('/dashboard') || pathname === '/campaigns') {
      return (
        <Link 
          href="/campaigns/new"
          className="bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-semibold px-4 h-10 flex items-center shadow-sm shadow-blue-500/20 transition-all text-sm"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Campaign
        </Link>
      )
    }
    return null
  }

  return (
    <header className="h-[72px] bg-white border-b border-gray-100 flex items-center justify-between px-6 lg:px-8 shadow-sm flex-shrink-0 z-10 w-full">
      <h1 className="text-[22px] font-bold font-heading text-gray-900 tracking-tight">
        {getPageTitle()}
      </h1>
      <div className="flex items-center space-x-4">
        {renderActions()}
      </div>
    </header>
  )
}

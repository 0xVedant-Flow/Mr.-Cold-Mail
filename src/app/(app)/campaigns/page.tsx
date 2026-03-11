"use client"
import React, { useEffect, useState } from 'react'
import { FileText, Search, MoreHorizontal, Send, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { useAuthStore } from '@/stores/authStore'

export default function CampaignsPage() {
  const { user } = useAuthStore()
  const supabase = createClient()
  const [campaigns, setCampaigns] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchCampaigns = async () => {
      if (!user) return
      const { data } = await supabase
        .from('campaigns')
        .select('*')
        .order('created_at', { ascending: false })
      
      if (data) setCampaigns(data)
      setLoading(false)
    }
    fetchCampaigns()
  }, [user, supabase])

  if (loading) {
     return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 text-blue-500 animate-spin" /></div>
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-[22px] font-bold text-gray-900 font-heading">All Campaigns</h2>
        <div className="flex items-center gap-4">
          <div className="relative hidden md:block">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input type="text" placeholder="Search campaigns..." className="w-56 lg:w-72 h-10 pl-9 pr-3 rounded-lg border border-gray-200 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition" />
          </div>
          <Link href="/campaigns/new" className="bg-blue-500 text-white rounded-lg px-5 h-10 flex items-center font-semibold text-sm hover:bg-blue-600 transition shadow-sm">
            + New Campaign
          </Link>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm relative overflow-hidden">
        <div className="grid grid-cols-12 gap-4 bg-gray-50 border-b border-gray-100 h-11 items-center px-6 text-xs text-gray-500 uppercase tracking-wide font-semibold">
          <div className="col-span-5">Campaign Name</div>
          <div className="col-span-2">Leads</div>
          <div className="col-span-2">Status</div>
          <div className="col-span-2 hidden sm:block">Emails Done</div>
          <div className="col-span-1 text-right">Actions</div>
        </div>

        {campaigns.length === 0 ? (
          <div className="py-20 text-center flex flex-col items-center justify-center">
            <Send className="w-16 h-16 text-gray-200 mb-4" />
            <h3 className="text-xl font-bold text-gray-900 font-heading">No campaigns yet</h3>
            <p className="text-gray-500 text-base mt-2 max-w-sm mx-auto mb-6">Create your first campaign and generate personalized emails in minutes.</p>
            <Link href="/campaigns/new" className="bg-blue-500 text-white rounded-lg px-6 h-11 flex items-center font-semibold hover:bg-blue-600 transition shadow">
              Create Your First Campaign
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {campaigns.map((c) => (
              <Link href={`/campaigns/${c.id}/editor`} key={c.id} className="grid grid-cols-12 gap-4 items-center h-[68px] px-6 hover:bg-blue-50/40 transition-colors group cursor-pointer border-b last:border-0 border-gray-50">
                <div className="col-span-5 flex items-center gap-3">
                  <div className="w-9 h-9 border border-gray-200 rounded-lg flex items-center justify-center bg-gray-50 group-hover:bg-blue-100 group-hover:border-blue-200 group-hover:text-blue-500 transition-colors shrink-0">
                    <FileText className="w-4 h-4 text-gray-400 group-hover:text-blue-500" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[15px] font-semibold text-gray-900 font-heading truncate">{c.name}</div>
                    <div className="text-[12px] font-medium text-gray-400 mt-0.5">{c.lead_count} leads uploaded</div>
                  </div>
                </div>
                <div className="col-span-2 text-sm text-gray-600 font-semibold">{c.lead_count}</div>
                <div className="col-span-2 flex items-center">
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider border ${
                    c.status === 'completed' || c.status === 'done' ? 'bg-green-50 text-green-700 border-green-200' :
                    c.status === 'processing' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                    c.status === 'draft' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
                    'bg-gray-100 text-gray-600 border-gray-200'
                  }`}>
                    {c.status === 'processing' && <span className="w-1.5 h-1.5 mr-1.5 bg-blue-500 rounded-full animate-pulse"></span>}
                    {c.status}
                  </span>
                </div>
                <div className="col-span-2 hidden sm:block text-sm text-gray-500 font-medium">
                  {c.emails_done || 0} / {c.lead_count}
                </div>
                <div className="col-span-1 flex items-center justify-end gap-2" onClick={(e) => {
                  /* e.preventDefault() prevents jumping inside link usually, but Link handles it. Safe side: */
                }}>
                  <div className="hidden md:flex text-blue-500 text-sm font-semibold h-8 px-3 items-center rounded hover:bg-blue-50 transition">Open &rarr;</div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

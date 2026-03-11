"use client"
import React, { useEffect, useState } from 'react'
import { TrendingUp, TrendingDown, Search, FileText, MoreHorizontal, Send, Zap } from 'lucide-react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { useAuthStore } from '@/stores/authStore'

export default function DashboardPage() {
  const { user } = useAuthStore()
  const supabase = createClient()
  const [campaigns, setCampaigns] = useState<any[]>([])

  useEffect(() => {
    const fetchCampaigns = async () => {
      if (!user) return
      const { data } = await supabase
        .from('campaigns')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5)
      
      if (data) setCampaigns(data)
    }
    fetchCampaigns()
  }, [user, supabase])

  return (
    <div className="max-w-7xl mx-auto">
      {/* STATS ROW */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          <div className="text-xs text-gray-500 uppercase tracking-wide font-semibold">Total Emails Generated</div>
          <div className="text-4xl font-bold text-gray-900 mt-2 font-heading">1,284</div>
          <div className="flex items-center gap-1 mt-2">
            <TrendingUp className="w-3.5 h-3.5 text-green-500" />
            <span className="text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded-full font-medium">+12% this week</span>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          <div className="text-xs text-gray-500 uppercase tracking-wide font-semibold">Active Campaigns</div>
          <div className="text-4xl font-bold text-gray-900 mt-2 font-heading">3</div>
          <div className="text-sm text-gray-400 mt-2">2 completed this month</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          <div className="text-xs text-gray-500 uppercase tracking-wide font-semibold">Leads This Month</div>
          <div className="mt-2 text-3xl font-bold font-heading">
            <span className="text-blue-600">88</span>
            <span className="text-gray-400"> / 500</span>
          </div>
          <div className="mt-3 h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div className="h-full bg-blue-500 rounded-full" style={{ width: '17.6%' }}></div>
          </div>
          <div className="text-xs text-gray-400 mt-1.5">412 leads remaining</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          <div className="text-xs text-gray-500 uppercase tracking-wide font-semibold">Avg Generation Time</div>
          <div className="text-4xl font-bold text-gray-900 mt-2 font-heading">42s</div>
          <div className="flex items-center gap-1 mt-2">
            <TrendingDown className="w-3.5 h-3.5 text-green-500" />
            <span className="text-xs text-green-600 font-medium">8s faster than last week</span>
          </div>
        </div>
      </div>

      {/* CAMPAIGNS SECTION */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-bold text-gray-900 font-heading">Your Recent Campaigns</h2>
        <div className="relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input type="text" placeholder="Search campaigns..." className="w-56 h-9 pl-9 pr-3 rounded-lg border border-gray-200 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition" />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        <div className="grid grid-cols-12 gap-4 bg-gray-50 border-b border-gray-100 h-11 items-center px-6 text-xs text-gray-500 uppercase tracking-wide font-semibold">
          <div className="col-span-4 lg:col-span-5">Campaign Name</div>
          <div className="col-span-2">Leads</div>
          <div className="col-span-3 lg:col-span-2">Status</div>
          <div className="col-span-2 hidden lg:block">Emails Done</div>
          <div className="col-span-3 lg:col-span-1 text-right">Actions</div>
        </div>

        {campaigns.length === 0 ? (
          <div className="py-20 text-center flex flex-col items-center">
            <Send className="w-16 h-16 text-gray-200" />
            <h3 className="text-xl font-bold text-gray-900 mt-4 font-heading">No campaigns yet</h3>
            <p className="text-gray-500 text-base mt-2 max-w-sm mx-auto">Create your first campaign and generate personalized emails in minutes.</p>
            <Link href="/campaigns/new" className="mt-6 bg-blue-500 text-white rounded-lg px-6 h-11 flex items-center font-semibold hover:bg-blue-600 transition">
              + Create Your First Campaign
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {campaigns.map((c) => (
              <Link href={`/campaigns/${c.id}/editor`} key={c.id} className="grid grid-cols-12 gap-4 items-center h-16 px-6 hover:bg-blue-50/40 transition-colors group cursor-pointer border-b last:border-0 border-gray-50">
                <div className="col-span-4 lg:col-span-5 flex items-center gap-3">
                  <FileText className="w-4 h-4 text-gray-400 group-hover:text-blue-500 transition-colors" />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-gray-900 truncate">{c.name}</div>
                    <div className="text-xs text-gray-400">{c.lead_count} leads uploaded</div>
                  </div>
                </div>
                <div className="col-span-2 text-sm text-gray-600 font-semibold">{c.lead_count}</div>
                <div className="col-span-3 lg:col-span-2 flex items-center">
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
                <div className="col-span-2 hidden lg:block text-sm text-gray-500 font-medium whitespace-nowrap">
                  {c.emails_done || 0} / {c.lead_count}
                </div>
                <div className="col-span-3 lg:col-span-1 flex items-center justify-end gap-2" onClick={(e) => {
                  /* let simple Link do the work */
                }}>
                  <div className="hidden md:flex text-blue-500 text-sm font-medium h-8 px-3 items-center rounded hover:bg-blue-50 transition">Open &rarr;</div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* USAGE UPGRADE BANNER */}
      <div className="mt-6 bg-blue-50 border border-blue-100 border-l-4 border-l-blue-500 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Zap className="w-5 h-5 text-blue-500" />
          <div>
            <div className="text-sm font-semibold text-gray-800">You&apos;ve used 88 of 500 leads this month</div>
            <div className="w-full md:w-64 h-1.5 bg-blue-100 rounded-full mt-1.5 overflow-hidden">
              <div className="h-full bg-blue-500" style={{ width: '17.6%' }}></div>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500">Need more?</span>
          <Link href="/billing" className="text-sm font-semibold text-blue-600 hover:underline">Upgrade to Agency &mdash; 2,000 leads/mo &rarr;</Link>
        </div>
      </div>
    </div>
  )
}

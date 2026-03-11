"use client"
import React from 'react'
import { ExternalLink, CheckCircle2 } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'

export default function BillingPage() {
  const { user } = useAuthStore()

  const handleCheckout = async (priceId: string) => {
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ priceId })
      })
      if (!res.ok) throw new Error('Checkout failed')
      const data = await res.json()
      if (data.url) window.location.href = data.url
    } catch (e) {
      console.error(e)
      alert("Failed to start checkout. Check Stripe configuration in .env.local")
    }
  }

  return (
    <div className="max-w-[720px] mx-auto py-8">
      {/* Current Plan Card */}
      <div className="bg-white rounded-2xl border-2 border-blue-500 p-7 mb-6 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-400 to-indigo-500"></div>
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-3">
            <h2 className="font-heading text-[22px] font-bold text-gray-900">{user?.plan || 'Free'} Plan</h2>
            <span className="bg-green-50 text-green-700 border border-green-200 text-xs font-semibold px-3 py-1 rounded-full">Active</span>
          </div>
          <button className="h-9 px-4 border border-gray-200 text-sm font-semibold rounded-lg flex items-center hover:bg-gray-50 transition text-gray-700">
             Manage Billing <ExternalLink className="w-3.5 h-3.5 ml-1.5" />
          </button>
        </div>

        <div className="mt-3 flex items-baseline">
          <span className="font-heading text-2xl font-bold text-blue-600">${user?.plan === 'Starter' ? '19' : user?.plan === 'Agency' ? '79' : user?.plan === 'Pro' ? '39' : '0'}</span>
          <span className="text-gray-400"> / month</span>
          <span className="text-sm text-gray-400 ml-3">&middot; Renews April 12, 2026</span>
        </div>

        <div className="mt-5">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-gray-600 font-medium">Leads used this month</span>
            <span className="text-blue-600 font-bold">88 / 500</span>
          </div>
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <div className="bg-blue-500 h-full rounded-full transition-all duration-500" style={{ width: '17.6%' }}></div>
          </div>
          <div className="text-xs text-gray-400 mt-1.5 font-medium">412 leads remaining</div>
        </div>

        <div className="mt-5 pt-5 border-t border-gray-100 flex items-center gap-3">
          <span className="text-sm text-gray-400 font-medium">Want to make changes?</span>
          <span className="text-sm text-red-500 hover:underline cursor-pointer font-semibold tracking-wide">Cancel subscription</span>
        </div>
      </div>

      {/* Plan Comparison */}
      <div className="mb-6">
        <h3 className="text-base font-bold text-gray-900 font-heading mb-4">Compare plans</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
            <div className="text-[13px] font-bold uppercase tracking-wider text-gray-500 mb-1">Starter</div>
            <div className="text-lg font-heading font-bold text-gray-900 mb-4">$19/mo</div>
            <div className="space-y-1.5 text-xs text-gray-600 font-medium h-24">
              <div>100 leads</div>
              <div>CSV upload</div>
              <div>Basic generation</div>
              <div>Export</div>
            </div>
            <button onClick={() => handleCheckout('price_starter')} className="w-full mt-4 h-9 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 font-bold hover:bg-gray-50 transition">Upgrade</button>
            <div className="text-[11px] text-red-400 mt-2 font-medium leading-tight">You&apos;ll lose: website scraping, variants</div>
          </div>

          <div className="bg-blue-50/20 border-2 border-blue-500 rounded-xl p-5 shadow-sm relative">
            <div className="absolute top-0 right-0 bg-blue-50 text-blue-700 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-bl-lg rounded-tr-lg border-b border-l border-blue-100">Current</div>
            <div className="text-[13px] font-bold uppercase tracking-wider text-blue-600 mb-1">Pro</div>
            <div className="text-lg font-heading font-bold text-blue-600 mb-4">$39/mo</div>
            <div className="space-y-1.5 text-xs text-gray-800 font-semibold h-24">
              <div className="flex gap-1.5 items-center"><CheckCircle2 className="w-3.5 h-3.5 text-green-500" /> 500 leads</div>
              <div className="flex gap-1.5 items-center"><CheckCircle2 className="w-3.5 h-3.5 text-green-500" /> Scraping</div>
              <div className="flex gap-1.5 items-center"><CheckCircle2 className="w-3.5 h-3.5 text-green-500" /> 2 variants</div>
              <div className="flex gap-1.5 items-center"><CheckCircle2 className="w-3.5 h-3.5 text-green-500" /> Templates</div>
            </div>
            <button onClick={() => handleCheckout('price_pro')} className="w-full mt-4 h-9 bg-blue-500 hover:bg-blue-600 border border-blue-500 rounded-lg text-sm text-white font-bold transition">Upgrade To Pro</button>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
            <div className="text-[13px] font-bold uppercase tracking-wider text-gray-500 mb-1">Agency</div>
            <div className="text-lg font-heading font-bold text-gray-900 mb-4">$79/mo</div>
            <div className="space-y-1.5 text-xs text-gray-600 font-medium h-24">
              <div>2,000 leads</div>
              <div>5 seats</div>
              <div>White-label</div>
              <div>API</div>
            </div>
            <button onClick={() => handleCheckout('price_agency')} className="w-full mt-4 h-9 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 rounded-lg text-sm font-bold shadow-sm transition">Upgrade To Agency &rarr;</button>
          </div>

        </div>
      </div>

      {/* Invoice Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
        <h3 className="text-base font-bold text-gray-900 p-5 border-b border-gray-100 font-heading">Billing History</h3>
        
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-xs text-gray-500 uppercase font-semibold">
            <tr>
              <th className="px-5 py-3 font-semibold">Date</th>
              <th className="px-5 py-3 font-semibold">Description</th>
              <th className="px-5 py-3 font-semibold">Amount</th>
              <th className="px-5 py-3 font-semibold">Status</th>
              <th className="px-5 py-3 font-semibold text-right">Receipt</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-gray-600 text-[13px] font-medium">
            {[
              { d: 'Mar 1, 2026', a: '$39.00' },
              { d: 'Feb 1, 2026', a: '$39.00' },
              { d: 'Jan 1, 2026', a: '$39.00' },
              { d: 'Dec 1, 2025', a: '$39.00' }
            ].map((inv, i) => (
              <tr key={i} className="hover:bg-gray-50/50 transition-colors">
                <td className="px-5 py-3.5 whitespace-nowrap">{inv.d}</td>
                <td className="px-5 py-3.5 whitespace-nowrap font-semibold text-gray-800">Pro Plan — Monthly</td>
                <td className="px-5 py-3.5 whitespace-nowrap">{inv.a}</td>
                <td className="px-5 py-3.5 whitespace-nowrap text-green-600 flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Paid</td>
                <td className="px-5 py-3.5 whitespace-nowrap text-right text-blue-500 hover:underline cursor-pointer">↓ PDF</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  )
}

"use client"
import React, { useState, useEffect } from 'react'
import { Camera, Lock, Loader2 } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { useToastStore } from '@/stores/toastStore'
import { createClient } from '@/lib/supabase/client'

export default function SettingsPage() {
  const { user } = useAuthStore()
  const addToast = useToastStore(state => state.addToast)
  const supabase = createClient()

  const [activeTab, setActiveTab] = useState('Profile')
  const [offer, setOffer] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  // For Personal Info
  const [fullName, setFullName] = useState('')

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user) return
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .single()
      
      if (data) {
        setOffer(data.offer || '')
        setFullName(user.name || '')
      }
      setLoading(false)
    }
    fetchProfile()
  }, [user, supabase])

  const handleSaveOffer = async () => {
    if (!user) return
    setSaving(true)
    const { error } = await supabase
      .from('users')
      .update({ offer })
      .eq('id', user.id)
      
    setSaving(false)
    if (error) {
      addToast('error', 'Failed to save offer')
    } else {
      addToast('success', 'Offer saved successfully')
    }
  }

  const handleSaveProfile = async () => {
    // Note: just simulating saving profile logic for now, though you can update custom metadata in auth or users table
    addToast('success', 'Profile updated successfully')
  }

  if (loading) {
    return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 text-blue-500 animate-spin" /></div>
  }

  return (
    <div className="max-w-[640px] mx-auto py-4">
      <div className="flex gap-1 border-b border-gray-200 mb-8 overflow-x-auto">
        {['Profile', 'Account', 'Notifications'].map(tab => (
          <button 
            key={tab} 
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-3 text-sm font-medium cursor-pointer transition whitespace-nowrap ${
              activeTab === tab 
                ? 'text-blue-600 border-b-2 border-blue-500 -mb-px' 
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50/50'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'Profile' && (
        <div className="animate-in fade-in duration-300">
          {/* Avatar Card */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 mb-5 flex items-center gap-5 shadow-sm">
            <div className="w-16 h-16 rounded-full bg-blue-500 text-white text-xl font-bold font-heading flex items-center justify-center relative group overflow-hidden">
              {user?.initials || 'U'}
              <div className="absolute inset-0 bg-black/40 items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer flex">
                <Camera className="w-5 h-5 text-white" />
              </div>
            </div>
            <div className="flex-1">
              <h4 className="text-[15px] font-semibold text-gray-900 leading-none">Profile Photo</h4>
              <p className="text-xs text-gray-400 mt-1">JPG, PNG up to 2MB</p>
            </div>
            <div className="flex flex-col items-center gap-2">
              <button className="h-8 px-4 border border-gray-200 text-gray-700 hover:bg-gray-50 rounded text-sm font-semibold transition">Upload Photo</button>
              <button className="text-[11px] font-semibold text-gray-400 hover:text-red-500 underline uppercase tracking-wider">Remove</button>
            </div>
          </div>

          {/* Personal Info Card */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 mb-5 shadow-sm">
            <h3 className="text-lg font-bold text-gray-900 font-heading mb-6">Personal Information</h3>
            
            <div className="grid grid-cols-2 gap-5 mb-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Full Name</label>
                <input value={fullName} onChange={e => setFullName(e.target.value)} className="w-full h-10 border border-gray-200 rounded-lg px-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Company Name</label>
                <input defaultValue="GrowthLab Inc" className="w-full h-10 border border-gray-200 rounded-lg px-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition" />
              </div>
            </div>

            <div className="mb-5">
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Work Email</label>
              <div className="relative">
                <input readOnly defaultValue={user?.email} className="w-full h-10 border border-gray-200 bg-gray-50 rounded-lg pl-3 pr-10 text-gray-500 cursor-not-allowed outline-none" />
                <span title="Contact support to change" className="absolute right-3 top-1/2 -translate-y-1/2 cursor-help">
                  <Lock className="w-4 h-4 text-gray-400" />
                </span>
              </div>
            </div>

            <div className="mb-0">
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Your Role</label>
              <select defaultValue="Founder/CEO" className="w-full h-10 border border-gray-200 rounded-lg px-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-white">
                 <option>Founder/CEO</option><option>Head of Sales</option><option>SDR/AE</option><option>Freelancer</option><option>Agency Owner</option>
              </select>
            </div>

            <div className="flex justify-between items-center mt-8 pt-6 border-t border-gray-100">
               <span className="text-sm font-semibold text-green-600 hidden">✓ Changes saved</span>
               <div className="flex-1" />
               <button onClick={handleSaveProfile} className="bg-blue-500 hover:bg-blue-600 text-white shadow shadow-blue-500/20 font-semibold h-10 px-6 rounded-lg transition">Save Changes</button>
            </div>
          </div>

          {/* Your Offer Card */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
            <h3 className="text-lg font-bold text-gray-900 font-heading">Your Offer</h3>
            <p className="text-[13px] font-medium text-blue-600 mt-1">AI uses this context to write better personalized emails</p>
            <textarea 
              value={offer}
              onChange={(e) => setOffer(e.target.value)}
              placeholder="e.g. We help SaaS companies reduce churn by 30% using automated customer health scoring and in-app nudges."
              className="mt-4 w-full h-28 border border-gray-200 rounded-lg p-3 text-gray-800 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none transition" 
              maxLength={500}
            />
            <div className="text-right text-[11px] font-medium text-gray-400 mt-1">{offer.length} / 500</div>
            <div className="flex justify-end mt-4">
               <button onClick={handleSaveOffer} disabled={saving} className="bg-blue-500 hover:bg-blue-600 disabled:opacity-50 text-white shadow shadow-blue-500/20 font-semibold h-9 px-6 rounded-lg transition">
                 {saving ? 'Saving...' : 'Save'}
               </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'Notifications' && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm animate-in fade-in duration-300">
           <h3 className="text-lg font-bold text-gray-900 font-heading mb-6">Email Notifications</h3>
           <div className="space-y-6">
              {[
                { label: 'Campaign completed', sub: 'When all emails in a campaign are generated', active: true },
                { label: 'Weekly usage summary', sub: 'Your lead usage and email stats', active: true },
                { label: 'Billing reminders', sub: 'Before your plan renews', active: false },
                { label: 'Product updates', sub: 'New features and improvements', active: true },
              ].map((n, i) => (
                <div key={i} className="flex justify-between items-center group">
                   <div>
                     <div className="text-[15px] font-semibold text-gray-900">{n.label}</div>
                     <div className="text-[13px] font-medium text-gray-500 mt-0.5">{n.sub}</div>
                   </div>
                   <div className={`w-10 h-6 shrink-0 rounded-full p-1 cursor-pointer transition-colors ${n.active ? 'bg-blue-500' : 'bg-gray-200'}`}>
                     <div className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform ${n.active ? 'translate-x-4' : 'translate-x-0'}`} />
                   </div>
                </div>
              ))}
           </div>
           <button className="mt-8 bg-blue-500 hover:bg-blue-600 text-white font-semibold h-10 px-6 rounded-lg transition shadow shadow-blue-500/20">Save Preferences</button>
        </div>
      )}

      {activeTab === 'Account' && (
        <div className="flex items-center justify-center py-20 bg-white border border-gray-200 rounded-xl shadow-sm text-gray-500 text-sm font-semibold">
           Authentication & Security settings
        </div>
      )}
    </div>
  )
}

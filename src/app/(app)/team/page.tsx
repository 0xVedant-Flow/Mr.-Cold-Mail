"use client"
import React, { useState } from 'react'
import { Plus, Info, X, Briefcase, Shield } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'

export default function TeamPage() {
  const { user } = useAuthStore()
  const [isInviteOpen, setIsInviteOpen] = useState(false)
  const [inviteRole, setInviteRole] = useState('Admin')

  return (
    <div className="max-w-[720px] mx-auto py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900 font-heading">Team Members</h2>
          <p className="text-sm text-gray-400 mt-0.5">2 of 5 seats used</p>
        </div>
        <button 
          onClick={() => setIsInviteOpen(true)}
           className="bg-blue-500 hover:bg-blue-600 text-white rounded-lg flex shadow shadow-blue-500/20 px-4 h-10 items-center text-sm font-semibold transition"
        >
          <Plus className="w-4 h-4 mr-2" />
          Invite Member
        </button>
      </div>

      {/* Members Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden mb-8 shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wide font-semibold border-b border-gray-100">
            <tr>
              <th className="px-6 py-3 font-semibold">Member</th>
              <th className="px-6 py-3 font-semibold hidden md:table-cell">Email</th>
              <th className="px-6 py-3 font-semibold">Role</th>
              <th className="px-6 py-3 font-semibold hidden sm:table-cell">Joined</th>
              <th className="px-6 py-3 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-[14px] text-gray-600">
            {/* You */}
            <tr className="hover:bg-gray-50/50 transition">
              <td className="px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-blue-500 text-white flex items-center justify-center font-bold text-xs shadow-sm pb-px">AJ</div>
                  <div>
                    <span className="font-bold text-gray-900 font-heading">Alex Johnson</span>
                    <span className="ml-2 bg-gray-100 text-gray-500 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full">You</span>
                  </div>
                </div>
              </td>
              <td className="px-6 py-4 hidden md:table-cell">alex@growthlab.io</td>
              <td className="px-6 py-4">
                <span className="bg-blue-50 text-blue-700 border border-blue-200 text-xs font-semibold px-2.5 py-1 rounded-full">Admin</span>
              </td>
              <td className="px-6 py-4 hidden sm:table-cell text-gray-500">Mar 1, 2026</td>
              <td className="px-6 py-4 text-right text-gray-400 text-sm">—</td>
            </tr>
            {/* Another Member */}
            <tr className="hover:bg-gray-50/50 transition">
              <td className="px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold text-xs shadow-sm pb-px">MT</div>
                  <span className="font-semibold text-gray-900 font-heading">Maria Torres</span>
                </div>
              </td>
              <td className="px-6 py-4 hidden md:table-cell">maria@growthlab.io</td>
              <td className="px-6 py-4">
                <span className="bg-gray-100 text-gray-700 text-xs font-semibold px-2.5 py-1 rounded-full">Member</span>
              </td>
              <td className="px-6 py-4 hidden sm:table-cell text-gray-500">Mar 8, 2026</td>
              <td className="px-6 py-4 text-right">
                <span className="text-red-500 hover:underline cursor-pointer text-sm font-semibold transition">Remove</span>
              </td>
            </tr>
            {/* Pending */}
            <tr className="bg-gray-50 hover:bg-gray-50/80 transition">
               <td className="px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 flex items-center justify-center font-bold text-xs border border-dashed border-gray-300 bg-white rounded-full"></div>
                  <span className="font-medium text-gray-500 italic text-sm">james@startup.com</span>
                </div>
              </td>
              <td className="px-6 py-4 hidden md:table-cell text-gray-400">—</td>
              <td className="px-6 py-4">
                 <span className="text-xs font-semibold px-2.5 py-1 rounded-full border border-gray-200 text-gray-500 uppercase tracking-widest">Pending</span>
              </td>
              <td className="px-6 py-4 hidden sm:table-cell text-gray-400 text-sm italic">Invited Mar 10</td>
              <td className="px-6 py-4 text-right">
                <div className="flex items-center justify-end gap-3 text-sm font-semibold">
                   <span className="text-blue-500 hover:underline cursor-pointer">Resend</span>
                   <span className="text-gray-400 hover:text-gray-600 transition cursor-pointer">Cancel</span>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Invite Modal */}
      {isInviteOpen && (
        <div className="fixed inset-0 bg-navy-900/60 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in duration-200 p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-lg animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-heading text-xl font-bold text-gray-900">Invite a team member</h3>
              <button onClick={() => setIsInviteOpen(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5"/></button>
            </div>
            
            <label className="block text-sm font-semibold text-gray-700 mb-2">Email address</label>
            <input type="email" placeholder="colleague@company.com" className="w-full h-11 border border-gray-200 rounded-lg px-4 mb-6 focus:ring-2 focus:ring-blue-500 outline-none transition" />
            
            <label className="block text-sm font-semibold text-gray-700 mb-3">Role</label>
            <div className="space-y-3">
              <div onClick={() => setInviteRole('Admin')} className={`p-4 rounded-xl border-2 cursor-pointer transition ${inviteRole === 'Admin' ? 'border-blue-500 bg-blue-50/50' : 'border-gray-200 hover:bg-gray-50'}`}>
                <div className="flex items-center gap-2 font-bold text-gray-900 text-[15px]"><Shield className={`w-4 h-4 ${inviteRole === 'Admin' ? 'text-blue-600' : 'text-gray-500'}`} /> Admin — Full access</div>
                <div className="text-xs text-gray-500 ml-6 mt-1 font-medium">Can manage campaigns, billing, and team members.</div>
              </div>
              <div onClick={() => setInviteRole('Member')} className={`p-4 rounded-xl border-2 cursor-pointer transition ${inviteRole === 'Member' ? 'border-blue-500 bg-blue-50/50' : 'border-gray-200 hover:bg-gray-50'}`}>
                <div className="flex items-center gap-2 font-bold text-gray-900 text-[15px]"><Briefcase className={`w-4 h-4 ${inviteRole === 'Member' ? 'text-blue-600' : 'text-gray-500'}`} /> Member — Limited access</div>
                <div className="text-xs text-gray-500 ml-6 mt-1 font-medium">Can create and manage campaigns only. Cannot access billing or team settings.</div>
              </div>
            </div>

            <div className="bg-blue-50 rounded-lg p-3 mt-6 flex items-start gap-2 border border-blue-100">
               <Info className="w-4 h-4 text-blue-500 shrink-0 mt-[2px]" />
               <p className="text-sm font-medium text-blue-800 leading-snug">They'll receive an email invitation to join your workspace. Expires in 7 days.</p>
            </div>

            <div className="flex gap-3 justify-end mt-8">
               <button onClick={() => setIsInviteOpen(false)} className="px-6 h-11 border border-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition">Cancel</button>
               <button onClick={() => setIsInviteOpen(false)} className="px-6 h-11 bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-lg shadow shadow-blue-500/20 transition">Send Invitation &rarr;</button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

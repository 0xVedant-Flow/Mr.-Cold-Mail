"use client"
import React, { useState } from 'react'
import { FileText, Info, MoreHorizontal } from 'lucide-react'

// Dummy Data matching specification exactly
const SAMPLE_TEMPLATES = [
  { id: 1, name: 'Agency Outreach', tone: 'Direct', goal: 'Book a Call', content: 'We help agencies automate their client outreach, saving 10+ hours a week while improving response rates.', usage: 3 },
  { id: 2, name: 'SaaS Founders', tone: 'Friendly', goal: 'Start Conversation', content: 'We work with early-stage SaaS companies to implement scalable GTM strategies.', usage: 8 },
  { id: 3, name: 'Enterprise Sales', tone: 'Professional', goal: 'Request Demo', content: 'Our platform helps enterprise teams consolidate their revenue operations and forecast accurately.', usage: 1 }
]

export default function TemplatesPage() {
  const [templates] = useState(SAMPLE_TEMPLATES)

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-6 bg-blue-50 border border-blue-100 rounded-xl p-4 flex items-center gap-3">
        <Info className="w-[18px] h-[18px] text-blue-500" />
        <p className="text-sm text-blue-800 font-medium">Templates let you save tone, goal, and custom instructions to reuse across campaigns.</p>
      </div>

      {templates.length === 0 ? (
        <div className="py-16 text-center flex flex-col items-center justify-center">
          <FileText className="w-16 h-16 text-gray-200 mb-4" />
          <h3 className="font-heading text-[22px] font-bold text-gray-900">No templates yet</h3>
          <p className="text-gray-500 text-sm mt-2 mb-6">Save your AI settings as a template to reuse across campaigns.</p>
          <button className="bg-blue-500 text-white rounded-lg px-6 h-11 font-semibold hover:bg-blue-600 transition shadow">
            + Create First Template
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {templates.map(t => (
            <div key={t.id} className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition cursor-pointer flex flex-col">
              <div className="flex justify-between items-start">
                <h4 className="text-base font-bold text-gray-900 font-heading leading-tight truncate">{t.name}</h4>
                <button className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 p-1 rounded transition w-6 h-6 flex items-center justify-center"><MoreHorizontal className="w-4 h-4" /></button>
              </div>
              <div className="mt-2 flex gap-2 flex-wrap">
                <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${t.tone === 'Direct' ? 'bg-orange-50 text-orange-700 border-orange-200' : t.tone === 'Friendly' ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-gray-100 text-gray-700 border-gray-300'}`}>{t.tone}</span>
                <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${t.goal === 'Book a Call' ? 'bg-purple-50 text-purple-700 border-purple-200' : t.goal === 'Start Conversation' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-gray-100 text-gray-700 border-gray-300'}`}>{t.goal}</span>
              </div>
              <div className="mt-4 text-sm text-gray-500 leading-relaxed line-clamp-3 mb-4 flex-1">
                {t.content}
              </div>
              <div className="mt-auto flex items-center justify-between border-t border-gray-50 pt-4">
                <span className="text-xs text-gray-400 font-medium">Used in {t.usage} campaigns</span>
                <button className="text-blue-500 text-sm font-semibold hover:underline">Use Template &rarr;</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

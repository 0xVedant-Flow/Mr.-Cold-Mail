"use client"
import React, { useState } from 'react'
import { X, BarChart3, Download } from 'lucide-react'

interface ExportModalProps {
  isOpen: boolean
  onClose: () => void
  onExport: () => void
  count: number
}

export default function ExportModal({ isOpen, onClose, onExport, count }: ExportModalProps) {
  const [format, setFormat] = useState('csv')
  const [includes, setIncludes] = useState({
    leadInfo: true,
    companyRole: true,
    subjectLine: true,
    emailBody: true,
    allVariants: false
  })

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-navy-900/60 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-[480px] animate-in zoom-in-95 duration-200">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-[20px] font-bold text-gray-900 font-heading">Export Emails</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700 transition">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div>
          <label className="text-xs text-gray-400 uppercase tracking-wide font-semibold mb-3 block">EXPORT FORMAT</label>
          <div className="space-y-2">
            {[
              { id: 'csv', label: 'CSV File', sub: 'Best for Excel, Google Sheets', badge: '.csv' },
              { id: 'json', label: 'JSON Export', sub: 'For developers and Zapier', badge: '.json' },
              { id: 'clipboard', label: 'Copy All to Clipboard', sub: 'Paste anywhere instantly' }
            ].map(fmt => (
              <div 
                key={fmt.id} 
                onClick={() => setFormat(fmt.id)}
                className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition ${
                  format === fmt.id ? 'border-blue-500 bg-blue-50/50' : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                  format === fmt.id ? 'border-blue-500' : 'border-gray-300'
                }`}>
                  {format === fmt.id && <div className="w-2 h-2 rounded-full bg-blue-500" />}
                </div>
                <div className="flex-1">
                  <div className="text-sm font-semibold text-gray-900 leading-tight">{fmt.label}</div>
                  <div className="text-xs text-gray-500 mt-0.5">{fmt.sub}</div>
                </div>
                {fmt.badge && <div className="text-[11px] font-mono bg-gray-100 text-gray-600 px-2 py-0.5 rounded uppercase tracking-wider">{fmt.badge}</div>}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6">
          <label className="text-xs text-gray-400 uppercase tracking-wide font-semibold mb-3 block">INCLUDE IN EXPORT</label>
          <div className="space-y-2.5 mt-3">
             <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" checked={includes.leadInfo} onChange={(e) => setIncludes({...includes, leadInfo: e.target.checked})} className="w-4 h-4 rounded border-gray-300 text-blue-500 focus:ring-blue-500" />
                <span className="text-sm text-gray-700 font-medium">Lead name & email</span>
             </label>
             <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" checked={includes.companyRole} onChange={(e) => setIncludes({...includes, companyRole: e.target.checked})} className="w-4 h-4 rounded border-gray-300 text-blue-500 focus:ring-blue-500" />
                <span className="text-sm text-gray-700 font-medium">Company & role</span>
             </label>
             <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" checked={includes.subjectLine} onChange={(e) => setIncludes({...includes, subjectLine: e.target.checked})} className="w-4 h-4 rounded border-gray-300 text-blue-500 focus:ring-blue-500" />
                <span className="text-sm text-gray-700 font-medium">Subject line</span>
             </label>
             <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" checked={includes.emailBody} onChange={(e) => setIncludes({...includes, emailBody: e.target.checked})} className="w-4 h-4 rounded border-gray-300 text-blue-500 focus:ring-blue-500" />
                <span className="text-sm text-gray-700 font-medium">Email body</span>
             </label>
             <label className="flex items-center gap-3 cursor-pointer opacity-50">
                <input type="checkbox" disabled checked={includes.allVariants} onChange={(e) => setIncludes({...includes, allVariants: e.target.checked})} className="w-4 h-4 rounded border-gray-300 text-blue-500 focus:ring-blue-500 cursor-not-allowed" />
                <span className="text-sm text-gray-500 font-medium line-through">All variants</span>
                <span className="text-[11px] text-gray-400 ml-1">(Only 1 variant per lead generated)</span>
             </label>
          </div>
        </div>

        <div className="mt-6 bg-gray-50 border border-gray-200 rounded-xl p-4 flex items-center gap-2">
           <BarChart3 className="w-4 h-4 text-blue-500" />
           <span className="text-sm font-semibold text-gray-700">Exporting {count} emails as {format.toUpperCase()}</span>
        </div>

        <div className="mt-6 flex gap-3 pt-6 border-t border-gray-100">
           <button onClick={onClose} className="flex-1 h-11 border border-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition">Cancel</button>
           <button onClick={onExport} className="flex-1 h-11 bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-lg shadow shadow-blue-500/20 transition flex items-center justify-center">
             {format === 'clipboard' ? (
                <>Copy All <Download className="w-4 h-4 ml-2" /></>
             ) : (
                <><Download className="w-4 h-4 mr-2" /> Download Export</>
             )}
           </button>
        </div>
      </div>
    </div>
  )
}

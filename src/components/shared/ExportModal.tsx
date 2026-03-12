"use client"

import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, BarChart3, Download, Copy, FileCode, FileSpreadsheet, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'

interface ExportModalProps {
  isOpen: boolean
  onClose: () => void
  onExport: () => void
  count: number
}

export default function ExportModal({ isOpen, onClose, onExport, count }: ExportModalProps) {
  const [format, setFormat] = React.useState('csv')
  const [includes, setIncludes] = React.useState({
    leadInfo: true,
    companyRole: true,
    subjectLine: true,
    emailBody: true,
  })

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#0B0F1A]/80 backdrop-blur-xl"
          />
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-lg bg-[#1F2937] border border-white/10 rounded-3xl p-8 shadow-2xl overflow-hidden"
          >
            <div className="flex justify-between items-center mb-8">
               <h3 className="text-2xl font-heading font-black text-white px-1">Export Campaign</h3>
               <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full text-gray-500 hover:text-white">
                 <X size={20} />
               </Button>
            </div>

            <div className="space-y-8">
               {/* FORMAT SELECTION */}
               <div className="space-y-4">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em] ml-1">Export Format</label>
                  <div className="grid grid-cols-1 gap-3">
                     {[
                        { id: 'csv', label: 'CSV Spreadsheet', sub: 'Best for Lemlist, Instantly, Apollo', icon: FileSpreadsheet, color: 'text-green-400' },
                        { id: 'json', label: 'JSON Data', sub: 'For custom API integrations', icon: FileCode, color: 'text-blue-400' },
                        { id: 'clipboard', label: 'Copy to Clipboard', sub: 'Instant paste into any tool', icon: Copy, color: 'text-indigo-400' }
                     ].map(fmt => (
                        <div 
                           key={fmt.id} 
                           onClick={() => setFormat(fmt.id)}
                           className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex items-center gap-4 ${
                             format === fmt.id ? 'border-blue-500 bg-blue-500/10' : 'border-white/5 bg-white/5 hover:border-white/10'
                           }`}
                        >
                           <div className={`w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center ${fmt.color}`}>
                              <fmt.icon size={20} />
                           </div>
                           <div className="flex-1">
                              <p className="text-sm font-bold text-white">{fmt.label}</p>
                              <p className="text-[11px] text-gray-500 font-medium">{fmt.sub}</p>
                           </div>
                           {format === fmt.id && <CheckCircle2 className="text-blue-500" size={18} />}
                        </div>
                     ))}
                  </div>
               </div>

               {/* FIELD SELECTION */}
               <div className="space-y-4">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em] ml-1">Included Fields</label>
                  <div className="grid grid-cols-2 gap-4">
                     {[
                        { id: 'leadInfo', label: 'Lead Contact' },
                        { id: 'companyRole', label: 'Job & Company' },
                        { id: 'subjectLine', label: 'AI Subject' },
                        { id: 'emailBody', label: 'AI Body' }
                     ].map(field => (
                        <div key={field.id} className="flex items-center space-x-3 bg-white/5 p-3 rounded-xl border border-white/5">
                           <Checkbox 
                              id={field.id} 
                              checked={includes[field.id as keyof typeof includes]} 
                              onCheckedChange={(checked) => setIncludes({...includes, [field.id]: !!checked})}
                              className="border-white/20 data-[state=checked]:bg-blue-600"
                           />
                           <label htmlFor={field.id} className="text-xs font-bold text-gray-300 cursor-pointer">{field.label}</label>
                        </div>
                     ))}
                  </div>
               </div>

               {/* INFO BANNER */}
               <div className="bg-blue-600/10 border border-blue-500/20 rounded-2xl p-4 flex items-center gap-3">
                  <BarChart3 className="text-blue-400" size={18} />
                  <p className="text-xs text-blue-100/70 font-medium">
                     You are about to export <span className="text-white font-bold">{count} total personalized emails</span>.
                  </p>
               </div>

               {/* BUTTONS */}
               <div className="flex gap-4 pt-4">
                  <Button variant="ghost" onClick={onClose} className="h-14 flex-1 text-gray-400 font-bold hover:bg-white/5">Cancel</Button>
                  <Button 
                    onClick={onExport}
                    className="h-14 flex-[1.5] bg-blue-600 hover:bg-blue-500 text-white font-black shadow-lg shadow-blue-600/30"
                  >
                    {format === 'clipboard' ? (
                       <><Copy className="mr-2 w-5 h-5" /> Copy Emails</>
                    ) : (
                       <><Download className="mr-2 w-5 h-5" /> Download {format.toUpperCase()}</>
                    )}
                  </Button>
               </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

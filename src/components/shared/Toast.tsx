"use client"

import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, CheckCircle2, AlertCircle, Info, AlertTriangle } from 'lucide-react'
import { useToastStore, Toast as ToastType } from '@/stores/toastStore'

export default function ToastContainer() {
  const { toasts, removeToast } = useToastStore()

  return (
    <div className="fixed top-6 right-6 z-[9999] flex flex-col gap-3 pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast: ToastType) => (
          <motion.div 
            key={toast.id} 
            initial={{ opacity: 0, x: 50, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
            className={`pointer-events-auto relative overflow-hidden flex items-center gap-4 bg-[#1F2937] border border-white/10 rounded-2xl shadow-2xl px-5 py-4 w-[340px] premium-glow`}
          >
            {/* Status Indicator Bar */}
            <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${
              toast.type === 'success' ? 'bg-green-500' :
              toast.type === 'error' ? 'bg-red-500' :
              toast.type === 'info' ? 'bg-blue-500' :
              'bg-yellow-500'
            }`} />

            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              toast.type === 'success' ? 'bg-green-500/10 text-green-500' :
              toast.type === 'error' ? 'bg-red-500/10 text-red-500' :
              toast.type === 'info' ? 'bg-blue-500/10 text-blue-500' :
              'bg-yellow-500/10 text-yellow-500'
            }`}>
              {toast.type === 'success' && <CheckCircle2 size={20} />}
              {toast.type === 'error' && <AlertCircle size={20} />}
              {toast.type === 'info' && <Info size={20} />}
              {toast.type === 'warning' && <AlertTriangle size={20} />}
            </div>
            
            <div className="flex-1 min-w-0">
               <p className="text-[14px] font-bold text-white tracking-tight leading-tight">
                 {toast.type === 'success' ? 'Success' : 
                   toast.type === 'error' ? 'Action Failed' : 
                   toast.type === 'info' ? 'Information' : 'Attention Required'}
               </p>
               <p className="text-[13px] text-gray-400 font-medium mt-1 leading-snug">
                 {toast.message}
               </p>
            </div>
            
            <button 
              onClick={() => removeToast(toast.id)} 
              className="ml-2 text-gray-600 hover:text-white transition-colors p-1"
            >
               <X size={16} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

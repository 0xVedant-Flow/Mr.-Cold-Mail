"use client"
import React from 'react'
import { X, CheckCircle2, AlertCircle, Info, AlertTriangle } from 'lucide-react'
import { useToastStore, Toast as ToastType } from '@/stores/toastStore'

export default function ToastContainer() {
  const { toasts, removeToast } = useToastStore()

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
      {toasts.map((toast: ToastType) => (
        <div 
          key={toast.id} 
          className={`pointer-events-auto flex items-center gap-3 bg-white border rounded-xl shadow-lg px-4 py-3 w-80 border-l-4 animate-in slide-in-from-right-full duration-200 ${
            toast.type === 'success' ? 'border-l-green-500' :
            toast.type === 'error' ? 'border-l-red-500' :
            toast.type === 'info' ? 'border-l-blue-500' :
            'border-l-yellow-500'
          }`}
        >
          {toast.type === 'success' && <CheckCircle2 className="w-[18px] h-[18px] text-green-500 shrink-0" />}
          {toast.type === 'error' && <AlertCircle className="w-[18px] h-[18px] text-red-500 shrink-0" />}
          {toast.type === 'info' && <Info className="w-[18px] h-[18px] text-blue-500 shrink-0" />}
          {toast.type === 'warning' && <AlertTriangle className="w-[18px] h-[18px] text-yellow-500 shrink-0" />}
          
          <p className={`text-sm tracking-tight font-medium my-0 flex-1 ${toast.type === 'error' ? 'text-red-900' : 'text-gray-800'}`}>
            {toast.message}
          </p>
          
          <button onClick={() => removeToast(toast.id)} className="ml-auto text-gray-400 hover:text-gray-600 transition p-0.5 rounded focus:outline-none focus:ring-1 focus:ring-gray-300">
             <X className="w-3 h-3" />
          </button>
        </div>
      ))}
    </div>
  )
}

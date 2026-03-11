"use client"
import React from 'react'
import { AlertTriangle } from 'lucide-react'

interface ConfirmDialogProps {
  isOpen: boolean
  title: string
  message: string
  confirmText?: string
  cancelText?: string
  onConfirm: () => void
  onCancel: () => void
}

export default function ConfirmDialog({
  isOpen, title, message, confirmText = 'Confirm Delete', cancelText = 'Cancel', onConfirm, onCancel
}: ConfirmDialogProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-navy-900/60 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in duration-200 p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-sm animate-in zoom-in-95 duration-200">
        <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="w-6 h-6 text-red-500" />
        </div>
        
        <h3 className="text-[18px] font-bold text-gray-900 text-center font-heading">{title}</h3>
        <p className="text-[14px] text-gray-500 text-center leading-relaxed mt-2">{message}</p>
        
        <div className="mt-6 flex flex-col gap-2">
          <button 
            onClick={onConfirm}
            className="w-full h-11 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-lg shadow-sm transition"
          >
            {confirmText}
          </button>
          <button 
            onClick={onCancel}
            className="w-full h-11 border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 font-semibold rounded-lg transition"
          >
            {cancelText}
          </button>
        </div>
      </div>
    </div>
  )
}

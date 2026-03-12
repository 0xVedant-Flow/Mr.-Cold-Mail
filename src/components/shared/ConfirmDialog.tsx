"use client"

import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AlertTriangle, X } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface ConfirmDialogProps {
  isOpen: boolean
  title: string
  message: string
  confirmText?: string
  cancelText?: string
  onConfirm: () => void
  onCancel: () => void
  variant?: 'danger' | 'warning' | 'info'
}

export default function ConfirmDialog({
  isOpen, 
  title, 
  message, 
  confirmText = 'Confirm Action', 
  cancelText = 'Cancel', 
  onConfirm, 
  onCancel,
  variant = 'danger'
}: ConfirmDialogProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCancel}
            className="absolute inset-0 bg-[#0B0F1A]/80 backdrop-blur-xl"
          />
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-sm bg-[#1F2937] border border-white/10 rounded-3xl p-8 shadow-2xl overflow-hidden"
          >
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl ${
              variant === 'danger' ? 'bg-red-500/10 text-red-500 shadow-red-500/10' :
              variant === 'warning' ? 'bg-yellow-500/10 text-yellow-500 shadow-yellow-500/10' :
              'bg-blue-500/10 text-blue-500 shadow-blue-500/10'
            }`}>
              <AlertTriangle size={28} />
            </div>
            
            <h3 className="text-xl font-heading font-black text-white text-center tracking-tight">{title}</h3>
            <p className="text-sm text-gray-500 text-center leading-relaxed mt-3 font-medium px-2">{message}</p>
            
            <div className="mt-8 space-y-3">
              <Button 
                onClick={onConfirm}
                className={`w-full h-12 font-black transition-all ${
                  variant === 'danger' ? 'bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-600/20' :
                  variant === 'warning' ? 'bg-yellow-600 hover:bg-yellow-500 text-white shadow-lg shadow-yellow-600/20' :
                  'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/20'
                }`}
              >
                {confirmText}
              </Button>
              <Button 
                variant="ghost" 
                onClick={onCancel}
                className="w-full h-12 text-gray-500 font-bold hover:text-white"
              >
                {cancelText}
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

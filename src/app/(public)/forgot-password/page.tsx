"use client"

import * as React from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Sparkles, 
  Mail, 
  ChevronRight, 
  ArrowLeft,
  Loader2,
  CheckCircle2
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'

export default function ForgotPasswordPage() {
  const [emailSent, setEmailSent] = React.useState(false)
  const [loading, setLoading] = React.useState(false)
  const [email, setEmail] = React.useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      setEmailSent(true)
    }, 1500)
  }

  return (
    <div className="min-h-screen bg-[#0B0F1A] flex overflow-hidden">
      {/* BACKGROUND EFFECTS */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] right-[-10%] w-[60%] h-[60%] bg-blue-600/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[60%] h-[60%] bg-indigo-600/10 blur-[120px] rounded-full" />
      </div>

      {/* LEFT MARKETING PANEL (Hidden on Mobile) */}
      <div className="hidden lg:flex w-[40%] border-r border-white/5 bg-[#111827]/40 flex-col p-12 relative">
        <div className="flex items-center gap-3 mb-24">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
            <Sparkles size={20} />
          </div>
          <span className="text-2xl font-heading font-black text-white tracking-tighter">Mr. Cold Mail</span>
        </div>

        <div className="flex-1 flex flex-col justify-center max-w-sm mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-5xl font-heading font-black text-white leading-[1.1] mb-8">
              No stress, <br />
              we've got <br />
              <span className="text-blue-500">you covered.</span>
            </h1>
            <p className="text-lg text-gray-400 font-medium leading-relaxed">
              We'll send you a secure link to reset your credentials and get you back into the engine.
            </p>
          </motion.div>
        </div>

        <div className="text-xs font-bold text-gray-700 uppercase tracking-widest">
           © 2026 MR. COLD MAIL ARCHITECTURE
        </div>
      </div>

      {/* RIGHT AUTH PANEL */}
      <div className="flex-1 flex items-center justify-center p-8 relative z-10 overflow-y-auto">
        <Link href="/" className="lg:hidden absolute top-8 left-8 flex items-center gap-2 text-white font-bold">
           <Sparkles className="text-blue-500" />
           Mr. Cold Mail
        </Link>
        
        <div className="w-full max-w-md">
          <AnimatePresence mode="wait">
            {emailSent ? (
              <motion.div 
                key="success"
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="text-center"
              >
                <div className="w-20 h-20 rounded-3xl bg-green-500/10 flex items-center justify-center text-green-500 mx-auto mb-8 shadow-xl shadow-green-500/10">
                   <CheckCircle2 size={32} />
                </div>
                <h2 className="text-3xl font-heading font-black text-white mb-4 tracking-tight">Check your inbox</h2>
                <p className="text-gray-500 font-medium text-lg leading-relaxed mb-10">
                  Instruction to reset your password has been sent to <span className="text-white font-bold">{email}</span>.
                </p>
                <div className="space-y-4">
                   <Button asChild className="w-full h-14 bg-blue-600 hover:bg-blue-500 text-white font-black rounded-2xl shadow-xl shadow-blue-600/20">
                      <Link href="/login">Return to Login</Link>
                   </Button>
                   <Button variant="ghost" onClick={() => setEmailSent(false)} className="w-full h-12 text-gray-500 font-bold hover:text-white">
                      Didn't receive? Resend
                   </Button>
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="form"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <div className="mb-10">
                  <h2 className="text-3xl font-heading font-black text-white mb-2 tracking-tight">Reset Password</h2>
                  <p className="text-gray-500 font-medium">Forgot your keys? Enter your email to restore access.</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-3">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Work Email</label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                      <Input 
                        required 
                        type="email" 
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        placeholder="name@company.com" 
                        className="h-14 bg-white/5 border-white/10 text-white pl-12 text-lg focus-visible:ring-blue-500/40 rounded-2xl" 
                      />
                    </div>
                  </div>

                  <Button 
                    disabled={loading} 
                    type="submit" 
                    className="w-full h-14 bg-blue-600 hover:bg-blue-500 text-white font-black rounded-2xl shadow-xl shadow-blue-600/20 transition-all active:scale-[0.98]"
                  >
                    {loading ? (
                      <Loader2 className="animate-spin w-6 h-6" />
                    ) : (
                      <>
                        Send Reset Hook
                        <ChevronRight className="w-5 h-5 ml-2" />
                      </>
                    )}
                  </Button>
                </form>
                
                <div className="mt-10 pt-8 border-t border-white/5 flex justify-center">
                   <Link href="/login" className="text-gray-500 hover:text-white font-bold text-sm transition flex items-center gap-2">
                     <ArrowLeft size={16} />
                     Back to Login Entry
                   </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}

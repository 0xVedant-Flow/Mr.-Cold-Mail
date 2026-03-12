"use client"

import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Sparkles, 
  User as UserIcon,
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  AlertCircle, 
  ChevronRight,
  ArrowLeft,
  CheckCircle2,
  Loader2
} from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'

export default function SignUpPage() {
  const router = useRouter()
  const { login } = useAuthStore()
  const [showPassword, setShowPassword] = React.useState(false)
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState('')

  const [name, setName] = React.useState('')
  const [email, setEmail] = React.useState('')
  const [password, setPassword] = React.useState('')

  const supabase = createClient()

  const handleGoogleLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/api/auth/callback`
      }
    })
  }

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name,
        }
      }
    })

    if (signUpError) {
      setError(signUpError.message)
      setLoading(false)
      return
    }

    if (data.user) {
      login({ 
        id: data.user.id, 
        name: name, 
        email: email, 
        plan: 'Starter', 
        initials: name.substring(0, 2).toUpperCase() 
      })
      router.push('/dashboard')
    }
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
        <div className="flex items-center gap-3 mb-20">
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
              Initiate <br />
              hyper-sales <br />
              <span className="text-blue-500">at scale.</span>
            </h1>
            
            <div className="space-y-6 mb-12">
               {[
                 "10 Credits Included Free",
                 "AI Real-time Web Research",
                 "Premium Email Sequencing",
                 "High-Conversion Copy"
               ].map((item, i) => (
                 <div key={i} className="flex items-center gap-4 group">
                    <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-500 border border-blue-500/20 group-hover:bg-blue-500 group-hover:text-white transition-all">
                       <CheckCircle2 size={16} />
                    </div>
                    <span className="text-gray-400 font-bold text-sm tracking-tight">{item}</span>
                 </div>
               ))}
            </div>

            <p className="text-sm text-gray-600 font-bold leading-relaxed uppercase tracking-widest">
              Join 500+ Top SDR Teams
            </p>
          </motion.div>
        </div>

        <div className="text-xs font-bold text-gray-700 uppercase tracking-widest">
           © 2026 MR. COLD MAIL INFRASTRUCTURE
        </div>
      </div>

      {/* RIGHT AUTH PANEL */}
      <div className="flex-1 flex items-center justify-center p-8 relative z-10 overflow-y-auto">
        <Link href="/" className="lg:hidden absolute top-8 left-8 flex items-center gap-2 text-white font-bold">
           <Sparkles className="text-blue-500" />
           Mr. Cold Mail
        </Link>

        <div className="w-full max-w-md">
           <div className="mb-10">
              <h2 className="text-3xl font-heading font-black text-white mb-2 tracking-tight">Expand Outreach</h2>
              <p className="text-gray-500 font-medium">Create your AI outreach bunker in seconds.</p>
           </div>

           <div className="space-y-6">
              <Button 
                onClick={handleGoogleLogin} 
                variant="outline" 
                className="w-full h-14 border-white/10 bg-white/5 hover:bg-white/10 text-white gap-3 rounded-2xl font-bold transition-all"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
                Sign up with Google
              </Button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/5"></div></div>
                <div className="relative flex justify-center text-[10px] uppercase font-black tracking-[0.2em] text-gray-700">
                  <span className="bg-[#0B0F1A] px-4">Standard Registration</span>
                </div>
              </div>

              {error && (
                <motion.div 
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="p-4 bg-red-500/10 border border-red-500/20 text-red-500 rounded-2xl text-xs font-bold flex items-start gap-3"
                >
                  <AlertCircle size={16} className="shrink-0" />
                  <span>{error}</span>
                </motion.div>
              )}

              <form onSubmit={handleSignUp} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Full Name</label>
                  <div className="relative">
                    <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-600" />
                    <Input 
                      required 
                      type="text" 
                      value={name} 
                      onChange={e => setName(e.target.value)}
                      placeholder="Alex Johnson" 
                      className="h-14 bg-white/5 border-white/10 text-white pl-12 text-lg focus-visible:ring-blue-500/40 rounded-2xl" 
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Work Email</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-600" />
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

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Secret Password</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-600" />
                    <Input 
                      required 
                      type={showPassword ? 'text' : 'password'} 
                      value={password} 
                      onChange={e => setPassword(e.target.value)}
                      placeholder="••••••••" 
                      className="h-14 bg-white/5 border-white/10 text-white pl-12 pr-12 text-lg focus-visible:ring-blue-500/40 rounded-2xl" 
                    />
                    <button 
                      type="button" 
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-600 hover:text-white transition-colors"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <Button 
                  disabled={loading} 
                  type="submit" 
                  className="w-full h-14 bg-blue-600 hover:bg-blue-500 text-white font-black rounded-2xl shadow-xl shadow-blue-600/20 mt-4 transition-all active:scale-[0.98]"
                >
                  {loading ? (
                    <Loader2 className="animate-spin w-6 h-6" />
                  ) : (
                    <>
                      Construct Account
                      <ChevronRight className="w-5 h-5 ml-2" />
                    </>
                  )}
                </Button>
              </form>
              
              <p className="mt-10 text-center text-sm font-bold text-gray-500 underline-offset-4">
                Already established? <Link href="/login" className="text-blue-500 hover:text-white underline decoration-blue-500/30">Sign in to Bunker &rarr;</Link>
              </p>
           </div>
        </div>
      </div>
    </div>
  )
}

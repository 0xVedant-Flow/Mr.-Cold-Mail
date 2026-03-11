"use client"
import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Snowflake, Mail, Lock, Eye, EyeOff, AlertCircle, ChevronRight } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { createClient } from '@/lib/supabase/client'

export default function LoginPage() {
  const router = useRouter()
  const { login } = useAuthStore()
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const supabase = createClient()

  const handleGoogleLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/api/auth/callback`
      }
    })
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { data, error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password
    })

    if (signInError) {
      setError(signInError.message)
      setLoading(false)
      return
    }

    if (data.user) {
      // Mock store update just for UI before refresh
      login({ 
        id: data.user.id, 
        name: data.user.user_metadata?.name || 'User', 
        email: email, 
        plan: data.user.user_metadata?.plan || 'Starter', 
        initials: (data.user.user_metadata?.name || 'US').substring(0, 2).toUpperCase() 
      })
      router.push('/dashboard')
    }
  }

  return (
    <div className="flex h-screen bg-white">
      {/* LEFT PANEL */}
      <div className="hidden lg:flex w-1/2 bg-navy-900 flex-col relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.03)_2px,transparent_2px)] [background-size:24px_24px]"></div>
        
        <div className="p-8 relative z-10 flex items-center gap-2">
          <Snowflake className="w-6 h-6 text-white" />
          <span className="text-white font-bold font-heading text-[18px]">ColdCraft AI</span>
        </div>
        
        <div className="flex-1 flex flex-col justify-center px-12 max-w-md relative z-10 mx-auto">
          <div className="text-blue-400 text-xs font-semibold uppercase tracking-[0.2em]">TRUSTED BY 500+ TEAMS</div>
          <h1 className="font-heading text-4xl font-bold text-white leading-tight mt-3">Turn leads into conversations — automatically</h1>
          <p className="text-gray-400 text-base mt-4 leading-relaxed">
            Upload a CSV, get personalized emails for every lead. 
            No templates. No guesswork.
          </p>
        </div>
        <div className="p-8 relative z-10 text-gray-600 text-xs">© 2026 ColdCraft AI</div>
      </div>

      {/* RIGHT PANEL */}
      <div className="flex-1 flex items-center justify-center p-8 bg-white relative z-10 w-full">
        <div className="w-full max-w-md">
          <h2 className="font-heading text-[26px] font-bold text-gray-900">Welcome back</h2>
          <p className="text-gray-500 text-base mt-2 font-medium">Sign in to your ColdCraft account</p>

          <button onClick={handleGoogleLogin} type="button" className="mt-8 w-full h-11 border border-gray-200 bg-white hover:bg-gray-50 rounded-lg flex items-center justify-center gap-3 transition">
            <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
            <span className="text-gray-700 font-semibold text-[15px]">Continue with Google</span>
          </button>

          <div className="mt-6 flex items-center gap-3">
            <hr className="flex-1 border-gray-200" />
            <span className="text-gray-400 text-sm font-semibold">or sign in with email</span>
            <hr className="flex-1 border-gray-200" />
          </div>

          {error && (
            <div className="mt-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm border border-red-100 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-4 space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Work email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input required value={email} onChange={e => setEmail(e.target.value)} type="email" placeholder="alex@company.com" className="h-10 w-full border border-gray-200 rounded-lg pl-9 pr-3 text-[15px] focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input required value={password} onChange={e => setPassword(e.target.value)} type={showPassword ? 'text' : 'password'} placeholder="Min. 8 characters" className="h-10 w-full border border-gray-200 rounded-lg pl-9 pr-10 text-[15px] focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2">
                  {showPassword ? <EyeOff className="w-4 h-4 text-gray-400" /> : <Eye className="w-4 h-4 text-gray-400" />}
                </button>
              </div>
              <div className="mt-3 flex justify-between items-center">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="w-4 h-4 rounded border-gray-300 text-blue-500 focus:ring-blue-500" />
                  <span className="text-sm font-medium text-gray-600">Remember me</span>
                </label>
                <Link href="/forgot-password" className="text-blue-500 text-sm font-medium hover:underline">Forgot password?</Link>
              </div>
            </div>

            <button disabled={loading} type="submit" className="w-full h-11 mt-4 bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-lg flex items-center justify-center transition shadow-sm disabled:opacity-70">
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                  Authenticating...
                </div>
              ) : (
                <>
                  Sign In
                  <ChevronRight className="w-4 h-4 ml-1" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center text-sm font-medium text-gray-500">
            Don&apos;t have an account? <Link href="/signup" className="text-blue-500 hover:underline hover:text-blue-600">Start free &rarr;</Link>
          </div>
        </div>
      </div>
    </div>
  )
}

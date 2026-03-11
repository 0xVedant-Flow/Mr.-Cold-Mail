"use client"
import React, { useState } from 'react'
import Link from 'next/link'
import { Snowflake, Mail, ChevronRight } from 'lucide-react'

export default function ForgotPasswordPage() {
  const [emailSent, setEmailSent] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      setEmailSent(true)
    }, 1000)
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
          <h1 className="font-heading text-4xl font-bold text-white leading-tight mt-3">Reset your password</h1>
          <p className="text-gray-400 text-base mt-4 leading-relaxed">
            Enter your email and we&apos;ll send you a link to reset your password.
          </p>
        </div>
        <div className="p-8 relative z-10 text-gray-600 text-xs">© 2026 ColdCraft AI</div>
      </div>

      {/* RIGHT PANEL */}
      <div className="flex-1 flex items-center justify-center p-8 bg-white relative z-10 w-full">
        <div className="w-full max-w-md">
          {emailSent ? (
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <Mail className="w-8 h-8" />
              </div>
              <h2 className="font-heading text-[26px] font-bold text-gray-900">Check your email</h2>
              <p className="text-gray-500 text-base mt-2 font-medium">We&apos;ve sent a password reset link to your email address.</p>
              <Link href="/login" className="mt-8 bg-blue-500 hover:bg-blue-600 text-white font-semibold h-11 rounded-lg flex items-center justify-center w-full transition shadow-sm">
                Return to Login
              </Link>
            </div>
          ) : (
            <>
              <h2 className="font-heading text-[26px] font-bold text-gray-900">Reset password</h2>
              <p className="text-gray-500 text-base mt-2 font-medium mb-8">No worries, we&apos;ll send you reset instructions.</p>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email address</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input required type="email" placeholder="alex@company.com" className="h-10 w-full border border-gray-200 rounded-lg pl-9 pr-3 text-[15px] focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition" />
                  </div>
                </div>

                <button disabled={loading} type="submit" className="w-full h-11 mt-4 bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-lg flex items-center justify-center transition shadow-sm disabled:opacity-70">
                  {loading ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                      Sending...
                    </div>
                  ) : (
                    <>
                      Reset Password
                      <ChevronRight className="w-4 h-4 ml-1" />
                    </>
                  )}
                </button>
              </form>
              
              <div className="mt-6 flex justify-center">
                 <Link href="/login" className="text-gray-500 hover:text-gray-900 font-semibold text-sm transition flex items-center gap-1">
                   &larr; Back to Login
                 </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

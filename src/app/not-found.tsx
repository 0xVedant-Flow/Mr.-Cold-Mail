import React from 'react'
import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-navy-900 text-white p-4">
      <h1 className="text-[96px] font-heading font-bold text-gray-100 leading-none mb-4">404</h1>
      <h2 className="text-xl text-gray-500 mb-2 font-medium">Page not found</h2>
      <p className="text-gray-400 mb-8 max-w-sm text-center">The page you&apos;re looking for doesn&apos;t exist.</p>
      
      <Link href="/dashboard" className="bg-blue-500 hover:bg-blue-600 text-white rounded-lg px-6 h-11 flex items-center shadow shadow-blue-500/20 font-semibold transition">
        &larr; Go to Dashboard
      </Link>
    </div>
  )
}

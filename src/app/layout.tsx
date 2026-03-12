import type { Metadata } from 'next'
import { Inter, DM_Sans } from 'next/font/google'
import './globals.css'
import ToastContainer from '@/components/shared/Toast'
import AuthProvider from '@/components/shared/AuthProvider'
import { cn } from "@/lib/utils"

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-dm-sans',
})

export const metadata: Metadata = {
  title: 'Mr. Cold Mail | AI Cold Email Personalization at Scale',
  description:
    'Write 50 personalized cold emails in under 5 minutes. AI-powered outreach with real company research.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={cn(inter.variable, dmSans.variable, 'antialiased')}>
      <body className="bg-[#0B0F1A] text-gray-300 font-body antialiased selection:bg-blue-500/30 selection:text-white">
        <AuthProvider>
          {children}
        </AuthProvider>
        <ToastContainer />
      </body>
    </html>
  )
}

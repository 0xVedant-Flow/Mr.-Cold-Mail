import type { Metadata } from 'next'
import { Inter, DM_Sans, Geist } from 'next/font/google'
import './globals.css'
import ToastContainer from '@/components/shared/Toast'
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const dmSans = DM_Sans({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'], variable: '--font-dm-sans' })

export const metadata: Metadata = {
  title: 'ColdCraft AI | Turn leads into conversations',
  description: 'Write 50 personalized cold emails in under 5 minutes. Upload your leads, AI generates personalized cold emails, export anywhere.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={cn(inter.variable, dmSans.variable, "font-sans", geist.variable)}>
      <body className="bg-[#0B0F1A] text-gray-300 font-body antialiased selection:bg-blue-500/30 selection:text-white">
        {children}
        <ToastContainer />
      </body>
    </html>
  )
}

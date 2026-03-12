"use client"

import * as React from 'react'
import { motion } from 'framer-motion'
import { 
  CreditCard, 
  ExternalLink, 
  CheckCircle2, 
  TrendingUp,
  History,
  Download,
  ShieldCheck,
  Rocket,
  Plus,
  Loader2,
  Zap
} from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  Table, 
  TableBody, 
  TableCell,
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table'
import { getPlanDisplayName, getPlanLeadLimit } from '@/lib/plans'

interface PricingPlan {
  id: 'solo' | 'pro' | 'agency'
  name: string
  monthlyPrice: string
  yearlyPrice: string
  leads: string
  desc: string
  features: string[]
  monthlyPriceId: string
  yearlyPriceId: string
  highlighted?: boolean
}

const PLANS: PricingPlan[] = [
  {
    id: 'solo',
    name: 'Solo',
    monthlyPrice: '$17',
    yearlyPrice: '$10',
    leads: '75',
    desc: 'For solo founders & SDRs',
    features: ['75 AI emails / month', 'CSV import', 'Export to CSV', 'Email editor'],
    monthlyPriceId: process.env.NEXT_PUBLIC_STRIPE_SOLO_MONTHLY ?? '',
    yearlyPriceId: process.env.NEXT_PUBLIC_STRIPE_SOLO_YEARLY ?? '',
  },
  {
    id: 'pro',
    name: 'Pro',
    monthlyPrice: '$29',
    yearlyPrice: '$17',
    leads: '300',
    desc: 'Best for growing teams',
    features: ['300 AI emails / month', 'Website scraping', 'AI Improve', 'Templates', 'Priority support'],
    monthlyPriceId: process.env.NEXT_PUBLIC_STRIPE_PRO_MONTHLY ?? '',
    yearlyPriceId: process.env.NEXT_PUBLIC_STRIPE_PRO_YEARLY ?? '',
    highlighted: true,
  },
  {
    id: 'agency',
    name: 'Agency',
    monthlyPrice: '$69',
    yearlyPrice: '$41',
    leads: '2,000',
    desc: 'Scale outreach operations',
    features: ['2,000 AI emails / month', 'Website scraping', '5 team seats', 'AI Improve', 'Templates', 'Priority support'],
    monthlyPriceId: process.env.NEXT_PUBLIC_STRIPE_AGENCY_MONTHLY ?? '',
    yearlyPriceId: process.env.NEXT_PUBLIC_STRIPE_AGENCY_YEARLY ?? '',
  },
]

export default function BillingPage() {
  const { user, profile, setProfile } = useAuthStore()
  const supabase = createClient()
  const [billing, setBilling] = React.useState<'monthly' | 'yearly'>('monthly')
  const [loading, setLoading] = React.useState(false)
  const [checkoutLoading, setCheckoutLoading] = React.useState<string | null>(null)
  const [portalLoading, setPortalLoading] = React.useState(false)

  // Fetch fresh profile on mount
  React.useEffect(() => {
    const fetchProfile = async () => {
      if (!user) return
      const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
      if (data) setProfile(data)
    }
    fetchProfile()
  }, [user])

  const handleCheckout = async (plan: PricingPlan) => {
    const priceId = billing === 'monthly' ? plan.monthlyPriceId : plan.yearlyPriceId
    if (!priceId) {
      alert('Stripe is not configured yet. Add payment links to .env.local')
      return
    }

    // ── Direct Payment Link redirect (no API call needed) ──
    if (priceId.startsWith('https://buy.stripe.com') || priceId.startsWith('https://checkout.stripe.com')) {
      window.location.href = priceId
      return
    }

    // ── Hosted Checkout session (Price ID flow) ──
    setCheckoutLoading(plan.id)
    try {
      const res = await fetch('/api/billing/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ priceId, plan: plan.id, billing })
      })
      const data = await res.json()
      if (data.url) window.location.href = data.url
      else alert(data.error ?? 'Checkout failed')
    } catch (e) {
      console.error(e)
      alert('Something went wrong. Please try again.')
    }
    setCheckoutLoading(null)
  }

  const handlePortal = async () => {
    setPortalLoading(true)
    try {
      const res = await fetch('/api/billing/portal', { method: 'POST' })
      const data = await res.json()
      if (data.url) window.location.href = data.url
      else alert(data.error ?? 'Failed to open portal')
    } catch (e) {
      console.error(e)
    }
    setPortalLoading(false)
  }

  const currentPlan = profile?.plan ?? 'free'
  const leadsUsed = profile?.leads_used ?? 0
  const leadsLimit = profile?.leads_limit ?? 5
  const usagePercent = leadsLimit > 0 ? Math.round((leadsUsed / leadsLimit) * 100) : 0

  return (
    <div className="max-w-5xl mx-auto space-y-10 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-heading font-bold text-white tracking-tight">Billing & Credits</h2>
          <p className="text-gray-500 mt-2">Manage your subscription, view usage, and track lead credits.</p>
        </div>
        <Button 
          onClick={handlePortal}
          disabled={portalLoading || !profile?.stripe_customer_id}
          className="bg-[#1F2937] border border-white/5 hover:bg-white/10 text-white font-bold h-11 px-6"
        >
          {portalLoading ? <Loader2 className="animate-spin w-4 h-4 mr-2" /> : <ExternalLink size={16} className="mr-2" />}
          Manage Billing
        </Button>
      </div>

      {/* CURRENT STATUS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 bg-gradient-to-br from-blue-600 to-indigo-700 border-0 p-8 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-12 opacity-10 group-hover:scale-110 transition-transform">
            <Rocket size={180} />
          </div>
          
          <div className="relative z-10">
             <div className="flex items-center gap-3 mb-6">
                <Badge className="bg-white/20 text-white border-0 font-bold uppercase tracking-widest text-[10px] px-3">
                  Current Plan
                </Badge>
                <div className="flex items-center gap-1 text-blue-100/60 text-xs font-bold font-heading">
                   <ShieldCheck size={14} />
                   {profile?.subscription_status === 'active' ? 'Active Subscription' : 'Free Tier'}
                </div>
             </div>

             <h3 className="text-4xl font-heading font-black text-white mb-2">
               {getPlanDisplayName(currentPlan)} Plan
             </h3>
             <p className="text-blue-100/70 font-medium text-lg">
               {currentPlan === 'free' 
                 ? 'No subscription active · Upgrade to unlock more'
                 : `${leadsUsed} / ${leadsLimit} leads used this month`
               }
             </p>

             <div className="mt-10 space-y-3 max-w-md">
                <div className="flex justify-between text-xs font-bold uppercase tracking-[0.2em] text-blue-100">
                  <span>Monthly Usage</span>
                  <span>{leadsUsed}/{leadsLimit} Leads</span>
                </div>
                <div className="h-2 w-full bg-white/20 rounded-full overflow-hidden">
                   <div 
                     className="h-full bg-white transition-all duration-1000" 
                     style={{ width: `${Math.min(usagePercent, 100)}%` }} 
                   />
                </div>
                <p className="text-blue-100/60 text-xs font-medium">{usagePercent}% used · resets monthly</p>
             </div>
          </div>
        </Card>

        <Card className="bg-[#1F2937] border-white/5 p-8 flex flex-col">
           <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-500 mb-6">
             <Zap size={24} />
           </div>
           <h4 className="text-xl font-heading font-bold text-white mb-3">Need More Credits?</h4>
           <p className="text-sm text-gray-500 leading-relaxed font-medium flex-1">
             Upgrade your plan to unlock more AI-generated emails every month.
           </p>
           <Button 
             onClick={() => document.getElementById('upgrade-section')?.scrollIntoView({ behavior: 'smooth' })}
             className="mt-8 bg-white text-black hover:bg-gray-200 font-bold w-full h-11"
           >
              View Plans ↓
           </Button>
        </Card>
      </div>

      {/* BILLING CYCLE TOGGLE */}
      <div id="upgrade-section" className="space-y-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <h3 className="text-xl font-heading font-bold text-white flex items-center gap-2">
            <TrendingUp className="text-blue-500" size={20} />
            Upgrade Your Outreach
          </h3>
          <div className="flex items-center gap-2 bg-white/5 border border-white/5 rounded-xl p-1">
            <button
              onClick={() => setBilling('monthly')}
              className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${billing === 'monthly' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}
            >
              Monthly
            </button>
            <button
              onClick={() => setBilling('yearly')}
              className={`px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${billing === 'yearly' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}
            >
              Yearly
              <Badge className="bg-green-500/20 text-green-400 border-0 text-[10px] font-black">SAVE 40%</Badge>
            </button>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PLANS.map(plan => {
            const isCurrentPlan = currentPlan === plan.id
            const price = billing === 'monthly' ? plan.monthlyPrice : plan.yearlyPrice
            const period = billing === 'monthly' ? '/mo' : '/mo billed yearly'
            return (
              <motion.div
                key={plan.id}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.2 }}
              >
                <Card className={`relative flex flex-col p-8 h-full transition-all ${
                  plan.highlighted 
                    ? 'border-blue-500/50 bg-[#1F2937]/50 ring-2 ring-blue-500/20' 
                    : 'border-white/5 bg-[#1F2937]'
                }`}>
                   {plan.highlighted && (
                     <div className="absolute top-0 right-0 p-4">
                       <Badge className="bg-blue-600 text-white font-bold uppercase text-[9px]">Most Popular</Badge>
                     </div>
                   )}
                   {isCurrentPlan && (
                     <div className="absolute top-0 left-0 p-4">
                       <Badge className="bg-green-500/20 text-green-400 border-0 font-bold uppercase text-[9px]">Current</Badge>
                     </div>
                   )}
                   <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 mt-4">{plan.name}</p>
                   <h4 className="text-3xl font-heading font-black text-white mb-1">
                     {price}<span className="text-sm text-gray-500 font-bold">{period}</span>
                   </h4>
                   <p className="text-sm text-gray-500 font-medium mb-8">{plan.desc}</p>
                   
                   <ul className="space-y-3 mb-10 flex-1">
                     {plan.features.map(f => (
                       <li key={f} className="flex items-center gap-3 text-sm text-gray-300 font-medium">
                         <div className="w-5 h-5 rounded-full bg-green-500/10 flex items-center justify-center text-green-500 shrink-0">
                           <CheckCircle2 size={12} />
                         </div>
                         {f}
                       </li>
                     ))}
                   </ul>

                   <Button 
                     onClick={() => !isCurrentPlan && handleCheckout(plan)}
                     disabled={isCurrentPlan || checkoutLoading === plan.id}
                     className={`w-full h-11 font-black ${
                       isCurrentPlan 
                         ? 'bg-green-500/10 text-green-400 border border-green-500/20 cursor-default' 
                         : plan.highlighted 
                           ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/20' 
                           : 'bg-white/5 border border-white/10 hover:bg-white/10 text-white'
                     }`}
                   >
                     {checkoutLoading === plan.id ? (
                       <Loader2 className="animate-spin w-4 h-4" />
                     ) : isCurrentPlan ? (
                       '✓ Active Plan'
                     ) : (
                       `Upgrade to ${plan.name}`
                     )}
                   </Button>
                </Card>
              </motion.div>
            )
          })}
        </div>
      </div>

      {/* BILLING HISTORY */}
      <Card className="bg-[#1F2937] border-white/5">
        <CardHeader className="flex flex-row items-center justify-between border-b border-white/5 pb-6">
           <div>
             <CardTitle className="text-lg font-heading font-bold text-white flex items-center gap-2">
               <History size={18} className="text-gray-500" />
               Billing History
             </CardTitle>
             <CardDescription className="text-gray-500 font-medium">
               {profile?.stripe_customer_id 
                 ? 'Click "Manage Billing" above to view full invoice history in Stripe portal.'
                 : 'No billing history yet. Upgrade to a paid plan to get started.'}
             </CardDescription>
           </div>
        </CardHeader>
        <CardContent className="p-6">
          <div className="flex flex-col items-center justify-center py-12 text-gray-600 gap-3">
            <CreditCard size={40} className="opacity-30" />
            <p className="text-sm font-medium">
              {profile?.stripe_customer_id 
                ? 'View invoices in the Stripe billing portal →'
                : 'Invoice history will appear here after your first payment'}
            </p>
            {profile?.stripe_customer_id && (
              <Button
                onClick={handlePortal}
                variant="outline"
                className="h-9 text-xs border-white/10 bg-white/5 text-gray-400 font-bold mt-2"
              >
                Open Stripe Portal
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

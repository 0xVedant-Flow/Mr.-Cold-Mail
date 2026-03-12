import Stripe from 'stripe'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2026-02-25.clover',
})

export const PLAN_PRICE_IDS = {
  solo: {
    monthly: process.env.NEXT_PUBLIC_STRIPE_SOLO_MONTHLY!,
    yearly: process.env.NEXT_PUBLIC_STRIPE_SOLO_YEARLY!,
  },
  pro: {
    monthly: process.env.NEXT_PUBLIC_STRIPE_PRO_MONTHLY!,
    yearly: process.env.NEXT_PUBLIC_STRIPE_PRO_YEARLY!,
  },
  agency: {
    monthly: process.env.NEXT_PUBLIC_STRIPE_AGENCY_MONTHLY!,
    yearly: process.env.NEXT_PUBLIC_STRIPE_AGENCY_YEARLY!,
  },
}

export const PLAN_LEAD_LIMITS: Record<string, number> = {
  free: 5,
  solo: 75,
  pro: 300,
  agency: 2000,
}

export function getPlanFromPriceId(priceId: string): string {
  const map: Record<string, string> = {
    [process.env.NEXT_PUBLIC_STRIPE_SOLO_MONTHLY ?? '']:   'solo',
    [process.env.NEXT_PUBLIC_STRIPE_SOLO_YEARLY ?? '']:    'solo',
    [process.env.NEXT_PUBLIC_STRIPE_PRO_MONTHLY ?? '']:    'pro',
    [process.env.NEXT_PUBLIC_STRIPE_PRO_YEARLY ?? '']:     'pro',
    [process.env.NEXT_PUBLIC_STRIPE_AGENCY_MONTHLY ?? '']: 'agency',
    [process.env.NEXT_PUBLIC_STRIPE_AGENCY_YEARLY ?? '']:  'agency',
  }
  return map[priceId] ?? 'free'
}

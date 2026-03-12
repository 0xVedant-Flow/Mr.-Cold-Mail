import { NextResponse } from 'next/server'
import Stripe from 'stripe'
import { createClient } from '@supabase/supabase-js'
import { PLAN_LIMITS } from '@/lib/plans'

const PRICE_TO_PLAN: Record<string, string> = {
  // Map your Stripe Price IDs → plan keys
  // e.g. 'price_1234': 'pro'
  // Payment Links don't need entries here; plan is set via metadata
}

export const config = { api: { bodyParser: false } }

export async function POST(req: Request) {
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
    apiVersion: '2023-10-16' as any,
  })

  // Service role client — bypasses RLS so webhook can update any row
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || '',
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
  )

  const payload = await req.text()
  const sig = req.headers.get('Stripe-Signature') as string

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(payload, sig, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch (err: any) {
    console.error('[webhook] signature error:', err.message)
    return new NextResponse(`Webhook Error: ${err.message}`, { status: 400 })
  }

  const data = event.data.object as any

  // ── Checkout completed → upgrade plan ──────────────────────────────────
  if (event.type === 'checkout.session.completed') {
    const customerId = data.customer as string
    const planFromMeta = (data.metadata?.plan as string) ?? ''

    // Find the profile by Stripe customer ID
    const { data: profile } = await supabase
      .from('profiles')
      .select('id')
      .eq('stripe_customer_id', customerId)
      .single()

    if (profile) {
      // Determine the plan: prefer metadata, fall back to Price ID mapping
      let newPlan = planFromMeta
      if (!newPlan) {
        const lineItem = data.line_items?.data?.[0]
        const priceId = lineItem?.price?.id ?? ''
        newPlan = PRICE_TO_PLAN[priceId] ?? 'pro'
      }

      const leadsLimit = PLAN_LIMITS[newPlan as keyof typeof PLAN_LIMITS]?.leads ?? 5

      await supabase
        .from('profiles')
        .update({
          plan: newPlan,
          leads_limit: leadsLimit,
          subscription_status: 'active',
          stripe_customer_id: customerId,
        })
        .eq('id', profile.id)

      console.log(`[webhook] upgraded user ${profile.id} to plan: ${newPlan}`)
    } else {
      console.warn('[webhook] No profile found for customer:', customerId)
    }
  }

  // ── Subscription cancelled / expired → downgrade ────────────────────────
  if (
    event.type === 'customer.subscription.deleted' ||
    event.type === 'customer.subscription.updated'
  ) {
    const sub = data as Stripe.Subscription
    const customerId = sub.customer as string
    const isActive = sub.status === 'active' || sub.status === 'trialing'

    if (!isActive) {
      await supabase
        .from('profiles')
        .update({
          plan: 'free',
          leads_limit: 5,
          subscription_status: sub.status,
        })
        .eq('stripe_customer_id', customerId)

      console.log(`[webhook] downgraded customer ${customerId} to free (status: ${sub.status})`)
    } else {
      await supabase
        .from('profiles')
        .update({ subscription_status: sub.status })
        .eq('stripe_customer_id', customerId)
    }
  }

  // ── Payment succeeded → renew (optional: reset usage) ───────────────────
  if (event.type === 'invoice.payment_succeeded') {
    // Usage is reset by the monthly CRON job — nothing extra needed here
  }

  return new NextResponse('OK', { status: 200 })
}

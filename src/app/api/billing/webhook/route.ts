import { NextRequest, NextResponse } from 'next/server'
import { stripe, getPlanFromPriceId, PLAN_LEAD_LIMITS } from '@/lib/stripe'
import { createAdminClient } from '@/lib/supabase/admin'
import Stripe from 'stripe'

export async function POST(req: NextRequest) {
  const body = await req.text()
  const sig = req.headers.get('stripe-signature')!

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(
      body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    )
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: `Webhook error: ${msg}` }, { status: 400 })
  }

  const supabaseAdmin = createAdminClient()

  // Helper to extract supabase_user_id from metadata
  const getUserId = (metadata: Record<string, string> | null | undefined): string | undefined =>
    metadata?.supabase_user_id

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session
      const userId = getUserId(session.metadata ?? undefined)
      if (!userId) break

      const sub = await stripe.subscriptions.retrieve(session.subscription as string)
      const priceId = sub.items.data[0]?.price.id
      const plan = getPlanFromPriceId(priceId)

      await supabaseAdmin
        .from('profiles')
        .update({
          plan,
          subscription_status: 'active',
          stripe_subscription_id: sub.id,
          leads_limit: PLAN_LEAD_LIMITS[plan] ?? 5,
          leads_used: 0,
          billing_reset: new Date().toISOString(),
        })
        .eq('id', userId)
      break
    }

    case 'customer.subscription.updated': {
      const sub = event.data.object as Stripe.Subscription
      const userId = getUserId(sub.metadata)
      if (!userId) break

      const priceId = sub.items.data[0]?.price.id
      const plan = getPlanFromPriceId(priceId)

      await supabaseAdmin
        .from('profiles')
        .update({
          plan,
          subscription_status: sub.status,
          leads_limit: PLAN_LEAD_LIMITS[plan] ?? 5,
        })
        .eq('id', userId)
      break
    }

    case 'customer.subscription.deleted': {
      const sub = event.data.object as Stripe.Subscription
      const userId = getUserId(sub.metadata)
      if (!userId) break

      await supabaseAdmin
        .from('profiles')
        .update({
          plan: 'free',
          subscription_status: 'canceled',
          stripe_subscription_id: null,
          leads_limit: 5,
        })
        .eq('id', userId)
      break
    }

    case 'invoice.payment_failed': {
      const invoice = event.data.object as Stripe.Invoice
      // retrieve subscription to get metadata
      const subscriptionId = (invoice as unknown as { subscription?: string }).subscription
      if (!subscriptionId) break
      const sub = await stripe.subscriptions.retrieve(subscriptionId)
      const userId = getUserId(sub.metadata)
      if (!userId) break

      await supabaseAdmin
        .from('profiles')
        .update({ subscription_status: 'past_due' })
        .eq('id', userId)
      break
    }
  }

  return NextResponse.json({ received: true })
}

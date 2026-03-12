import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2023-10-16' as any,
})

/** Helper — is this value a Stripe hosted Payment Link URL? */
function isPaymentLinkUrl(val: string) {
  return val.startsWith('https://buy.stripe.com') || val.startsWith('https://checkout.stripe.com')
}

export async function POST(req: NextRequest) {
  try {
    const { priceId, plan, billing } = await req.json()

    if (!priceId) {
      return NextResponse.json({ error: 'Price ID not configured. Add Stripe price IDs to .env.local' }, { status: 400 })
    }

    // ── If the "priceId" is actually a Payment Link URL, redirect straight away ──
    if (isPaymentLinkUrl(priceId)) {
      // Append success & cancel params so Stripe redirects back to our app
      const url = new URL(priceId)
      url.searchParams.set('client_reference_id', plan ?? '')
      return NextResponse.json({ url: url.toString() })
    }

    // ── Otherwise treat it as a real Stripe Price ID and create a Checkout session ──
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Look up or create a Stripe customer linked to this user
    const { data: profile } = await supabase
      .from('profiles')
      .select('stripe_customer_id')
      .eq('id', user.id)
      .single()

    let customerId = profile?.stripe_customer_id

    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        metadata: { supabaseUserId: user.id },
      })
      customerId = customer.id

      await supabase
        .from('profiles')
        .update({ stripe_customer_id: customerId })
        .eq('id', user.id)
    }

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${process.env.NEXT_PUBLIC_URL}/dashboard?checkout=success`,
      cancel_url: `${process.env.NEXT_PUBLIC_URL}/billing?checkout=cancel`,
      metadata: { plan: plan ?? '', billing: billing ?? 'monthly' },
    })

    return NextResponse.json({ url: session.url })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Unknown error'
    console.error('[billing/checkout]', msg)
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}

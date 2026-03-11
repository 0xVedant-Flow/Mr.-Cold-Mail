import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import Stripe from 'stripe'

export async function POST(request: Request) {
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
    apiVersion: '2023-10-16' as any
  })

  try {
    const { priceId } = await request.json()
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return new NextResponse('Unauthorized', { status: 401 })
    }

    const { data: dbUser } = await supabase.from('users').select('stripe_customer_id').eq('id', user.id).single()
    let stripeCustomerId = dbUser?.stripe_customer_id

    // Create a new customer if one doesn't exist
    if (!stripeCustomerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        metadata: { supabaseUserId: user.id }
      })
      stripeCustomerId = customer.id
      await supabase.from('users').update({ stripe_customer_id: stripeCustomerId }).eq('id', user.id)
    }

    const session = await stripe.checkout.sessions.create({
      customer: stripeCustomerId,
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${process.env.NEXT_PUBLIC_URL}/dashboard?checkout=success`,
      cancel_url: `${process.env.NEXT_PUBLIC_URL}/billing?checkout=cancel`,
    })

    return NextResponse.json({ url: session.url })

  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Unknown error'
    console.error('Checkout error:', msg)
    return new NextResponse('Internal error', { status: 500 })
  }
}

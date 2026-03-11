import { NextResponse } from 'next/server'
import Stripe from 'stripe'
import { createClient } from '@supabase/supabase-js'

export async function POST(req: Request) {
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
    apiVersion: '2023-10-16' as any
  })

  // Webhooks require bypassing RLS
  const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || '',
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
  )

  const payload = await req.text()
  const sig = req.headers.get('Stripe-Signature') as string

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(
      payload,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    )
  } catch (err: any) {
    return new NextResponse(`Webhook Error: ${err.message}`, { status: 400 })
  }

  const data = event.data.object as any

  if (event.type === 'checkout.session.completed') {
    const customerId = data.customer
    
    // Find user by stripe customer id
    const { data: user } = await supabaseAdmin
      .from('users')
      .select('id')
      .eq('stripe_customer_id', customerId)
      .single()

    if (user) {
      await supabaseAdmin
        .from('users')
        .update({ plan: 'pro' }) // Basic logic: if they checkout, upgrade to pro
        .eq('id', user.id)
    }
  }

  if (event.type === 'invoice.payment_succeeded') {
    // Renew billing cycle, reset leads, etc.
  }

  return new NextResponse('OK', { status: 200 })
}

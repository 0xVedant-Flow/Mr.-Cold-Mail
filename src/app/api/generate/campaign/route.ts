import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: Request) {
  const { campaignId } = await request.json()
  const supabase = createClient()

  // 1. Fetch Campaign Details
  const { data: campaign, error: campErr } = await supabase
    .from('campaigns')
    .select('*')
    .eq('id', campaignId)
    .single()

  if (campErr || !campaign) {
    return NextResponse.json({ error: 'Campaign not found' }, { status: 404 })
  }

  // 2. Fetch User Offer
  const { data: user } = await supabase
    .from('users')
    .select('offer')
    .eq('id', campaign.user_id)
    .single()

  // 3. Fetch Pending Leads
  const { data: leads } = await supabase
    .from('leads')
    .select('*')
    .eq('campaign_id', campaignId)
    .eq('status', 'pending')

  if (!leads || leads.length === 0) {
    await supabase.from('campaigns').update({ status: 'completed' }).eq('id', campaignId)
    return NextResponse.json({ total: 0, done: 0, failed: 0 })
  }

  // Early return since processing will happen in background
  // Wait, Next.js API routes will close if we don't await, unless we fire and forget in Node?
  // Vercel serverless functions shouldn't do background work after returning response. 
  // Let's do it inline, but we might hit the max execution time (10s on hobby plan) if there are 500 leads.
  // The user prompt requests: "4. Process leads sequentially... update campaign.emails_done counter..."
  
  let done = 0
  let failed = 0

  for (const lead of leads) {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_URL}/api/generate/single`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          leadId: lead.id,
          firstName: lead.first_name,
          company: lead.company,
          role: lead.role,
          website: lead.website,
          tone: campaign.tone,
          goal: campaign.goal,
          userOffer: user?.offer || ''
        })
      })

      if (res.ok) {
        done++
      } else {
        failed++
      }

      // Update campaigns emails_done counter
      await supabase
        .from('campaigns')
        .update({ emails_done: done + failed }) // Or just total processed
        .eq('id', campaignId)
        
    } catch {
      failed++
    }

    // Rate limit safety
    await new Promise(resolve => setTimeout(resolve, 500))
  }

  // Update final status
  await supabase.from('campaigns').update({ status: 'completed' }).eq('id', campaignId)

  return NextResponse.json({ total: leads.length, done, failed })
}

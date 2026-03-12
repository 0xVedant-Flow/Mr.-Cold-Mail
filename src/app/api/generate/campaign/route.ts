import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
})

// ─── Email generation for a single lead ────────────────────────────────────
async function generateEmailForLead(lead: {
  id: string
  first_name: string
  role: string
  company: string
  website: string
}, tone: string, goal: string, userOffer: string): Promise<{ subject: string; body: string; scrapedContent: string }> {
  
  let scrapedContent = ''

  // 1. Firecrawl scrape (best-effort)
  if (lead.website) {
    try {
      const fcUrl = lead.website.startsWith('http') ? lead.website : `https://${lead.website}`
      const fcRes = await fetch('https://api.firecrawl.dev/v1/scrape', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.FIRECRAWL_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ url: fcUrl, formats: ['markdown'] })
      })

      if (fcRes.ok) {
        const fcData = await fcRes.json()
        // v1 response: { success: true, data: { markdown: "..." } }
        const md = fcData?.data?.markdown || fcData?.data?.content || fcData?.markdown || ''
        scrapedContent = md.substring(0, 700)
      }
    } catch (e) {
      console.error('Firecrawl scrape failed:', e)
    }
  }

  // 2. Map tone & goal
  const toneMap: Record<string, string> = {
    friendly: 'warm and conversational',
    professional: 'formal and business-focused',
    direct: 'short and punchy'
  }
  const goalMap: Record<string, string> = {
    'start_conversation': 'end with a soft, low-friction open question',
    'book_a_call': 'end by asking for a short 15-minute call',
    'request_demo': 'end by offering a quick product demo'
  }

  const currentTone = toneMap[tone?.toLowerCase()] ?? toneMap.friendly
  const goalInstruction = goalMap[goal?.toLowerCase().replace(/ /g, '_')] ?? goalMap.start_conversation

  // 3. Build prompts
  const systemPrompt = `You are an expert B2B SDR writing highly personalized cold outreach emails.
Rules:
- Under 120 words total
- Reference ONE specific real detail about the company if context is available
- Never use filler openers like "I hope this finds you well"
- Write in ${currentTone} tone
- ${goalInstruction}
- No placeholder brackets — write the complete, ready-to-send email
- Output ONLY valid JSON, no markdown, no extra text: {"subject": "...", "body": "..."}`

  const userPrompt = `Write a cold email to ${lead.first_name || 'there'}, who is ${lead.role || 'a decision maker'} at ${lead.company || 'their company'}.
Company context from their website: ${scrapedContent || 'No website data available.'}
Sender's offer / value prop: ${userOffer || 'Not specified.'}`

  // 4. Call OpenAI
  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ],
    max_tokens: 350,
    temperature: 0.72
  })

  const rawContent = completion.choices[0]?.message?.content ?? '{}'
  const cleanJson = rawContent.replace(/```json/g, '').replace(/```/g, '').trim()
  const parsed = JSON.parse(cleanJson)

  return {
    subject: parsed.subject || `Quick question for ${lead.first_name}`,
    body: parsed.body || `Hey ${lead.first_name}, I wanted to reach out about ${lead.company}...`,
    scrapedContent
  }
}

// ─── Main campaign generation route ─────────────────────────────────────────
export async function POST(request: Request) {
  const { campaignId } = await request.json()
  const supabase = createClient()

  // 1. Fetch campaign
  const { data: campaign, error: campErr } = await supabase
    .from('campaigns')
    .select('*')
    .eq('id', campaignId)
    .single()

  if (campErr || !campaign) {
    return NextResponse.json({ error: 'Campaign not found' }, { status: 404 })
  }

  // 2. Fetch user's offer
  const { data: userProfile } = await supabase
    .from('users')
    .select('offer')
    .eq('id', campaign.user_id)
    .single()

  const userOffer = userProfile?.offer || campaign.custom_instruction || ''

  // 3. Fetch pending leads
  const { data: leads } = await supabase
    .from('leads')
    .select('*')
    .eq('campaign_id', campaignId)
    .eq('status', 'pending')

  if (!leads || leads.length === 0) {
    await supabase
      .from('campaigns')
      .update({ status: 'completed', emails_done: 0 })
      .eq('id', campaignId)
    return NextResponse.json({ total: 0, done: 0, failed: 0 })
  }

  let done = 0
  let failed = 0

  // 4. Process each lead sequentially
  for (const lead of leads) {
    try {
      const { subject, body, scrapedContent } = await generateEmailForLead(
        lead,
        campaign.tone,
        campaign.goal,
        userOffer
      )

      // Save email
      await supabase.from('emails').upsert(
        { lead_id: lead.id, subject, body },
        { onConflict: 'lead_id' }
      )

      // Mark lead done
      await supabase
        .from('leads')
        .update({ status: 'done', scraped_context: scrapedContent })
        .eq('id', lead.id)

      done++
    } catch (err) {
      console.error(`Failed for lead ${lead.id}:`, err)
      await supabase
        .from('leads')
        .update({ status: 'failed' })
        .eq('id', lead.id)
      failed++
    }

    // Update progress counter after each lead so polling UI reflects real-time progress
    await supabase
      .from('campaigns')
      .update({ emails_done: done })
      .eq('id', campaignId)
  }

  // 5. Mark campaign complete
  await supabase
    .from('campaigns')
    .update({ status: 'completed', emails_done: done })
    .eq('id', campaignId)

  return NextResponse.json({ total: leads.length, done, failed })
}

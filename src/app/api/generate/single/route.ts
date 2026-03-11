import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import OpenAI from 'openai'

export async function POST(request: Request) {
  const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY || 'dummy_key'
  })

  const body = await request.json()
  const { leadId, firstName, company, role, website, tone, goal, userOffer } = body

  const supabase = createClient()
  let scrapedContent = ''
  
  // 1. Firecrawl Scrape
  if (website) {
    try {
      const fcUrl = website.startsWith('http') ? website : `https://${website}`
      const fcRes = await fetch("https://api.firecrawl.dev/v2/scrape", {
        method: "POST",
        headers: { 
          "Authorization": `Bearer ${process.env.FIRECRAWL_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          url: fcUrl,
          formats: ["markdown"]
        })
      })

      if (fcRes.ok) {
        const fcData = await fcRes.json()
        if (fcData?.data?.markdown) {
          scrapedContent = fcData.data.markdown.substring(0, 600)
        } else if (fcData?.data?.content) {
          scrapedContent = fcData.data.content.substring(0, 600)
        }
      }
    } catch (e) {
      console.error('Firecrawl failed', e)
    }
  }

  // 2. Map Tone and Goal
  const toneMap: Record<string, string> = {
    professional: "formal and business-focused",
    friendly: "warm and conversational",
    direct: "short and punchy"
  }
  const currentTone = toneMap[tone] || toneMap.friendly

  const goalMap: Record<string, string> = {
    book_call: "end with asking for a 15-min call",
    start_conversation: "end with a soft low-friction question",
    request_demo: "end with offering a quick product demo"
  }
  const goalInstruction = goalMap[goal] || goalMap.start_conversation

  // 3. Call OpenAI
  try {
    const systemPrompt = `You are an expert B2B SDR writing cold emails. Rules:
- Under 120 words total
- Reference ONE specific real detail about their company
- Never use 'I hope this finds you well' or similar openers
- Write in ${currentTone} tone
- ${goalInstruction}
- No placeholder text — write the full email
- Output ONLY valid JSON, nothing else: {"subject": "...", "body": "..."}`

    const userPrompt = `Write a cold email to ${firstName}, ${role} at ${company}.
Company context: ${scrapedContent || 'No website data available'}
Sender's offer: ${userOffer || 'Not specified'}
Make it feel genuinely researched and human.`

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      max_tokens: 300,
      temperature: 0.7
    })

    const aiRes = completion.choices[0].message?.content || '{}'
    let parsed
    try {
      // Strip markdown code fences if generated
      const cleanJson = aiRes.replace(/```json/g, '').replace(/```/g, '').trim()
      parsed = JSON.parse(cleanJson)
    } catch {
      throw new Error(`Failed to parse GPT response: ${aiRes}`)
    }

    // 4. Update Database
    await supabase
      .from('leads')
      .update({ status: 'done', scraped_context: scrapedContent })
      .eq('id', leadId)

    await supabase
      .from('emails')
      .upsert({ 
        lead_id: leadId, 
        subject: parsed.subject || `${firstName} - Quick question`, 
        body: parsed.body || `Hey ${firstName}, I wanted to reach out regarding ${company}...`
      }, { onConflict: 'lead_id' })

    return NextResponse.json({ success: true, leadId, subject: parsed.subject, body: parsed.body })

  } catch (error: unknown) {
    console.error('GPT Error:', error)
    await supabase.from('leads').update({ status: 'failed' }).eq('id', leadId)
    const errMessage = error instanceof Error ? error.message : 'Unknown error'
    return NextResponse.json({ success: false, error: errMessage }, { status: 500 })
  }
}

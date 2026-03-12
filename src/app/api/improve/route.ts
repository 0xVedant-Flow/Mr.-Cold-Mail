import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY! })

const IMPROVEMENT_INSTRUCTIONS: Record<string, string> = {
  concise:
    'Make it shorter and more punchy. Cut filler words. Target under 90 words total.',
  formal:
    'Make the tone more professional and formal. Use business language.',
  personalized:
    'Add more specific, concrete personalization about their company. Reference real details from the context.',
  different:
    'Completely rewrite with a fresh hook, angle, and CTA while keeping the same goal and lead.',
  shorter:
    'Cut it down significantly. Every sentence must earn its place. Under 70 words.',
  warmer:
    'Make the tone warmer and more human. Less corporate, more conversational.',
}

export async function POST(req: NextRequest) {
  const { currentSubject, currentBody, instruction, leadContext } = await req.json()

  const instructionText =
    IMPROVEMENT_INSTRUCTIONS[instruction] ?? instruction

  const prompt = `You are editing a cold email. Here is the current version:

Subject: ${currentSubject}
Body:
${currentBody}

Lead: ${leadContext?.firstName ?? ''} at ${leadContext?.company ?? ''} (${leadContext?.role ?? ''})

Instruction: ${instructionText}

Apply the instruction carefully. Keep what works. Output ONLY valid JSON, no markdown:
{"subject": "...", "body": "..."}`

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      max_tokens: 400,
      temperature: 0.75,
      messages: [{ role: 'user', content: prompt }],
    })

    const raw = response.choices[0]?.message?.content ?? ''
    const clean = raw
      .replace(/```json\n?/g, '')
      .replace(/```\n?/g, '')
      .trim()
    const parsed = JSON.parse(clean)

    return NextResponse.json({
      success: true,
      subject: parsed.subject,
      body: parsed.body,
    })
  } catch (err) {
    console.error('Improve API error:', err)
    return NextResponse.json({ success: false, error: 'AI improvement failed' }, { status: 500 })
  }
}

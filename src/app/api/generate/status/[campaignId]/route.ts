import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: Request, { params }: { params: { campaignId: string } }) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('campaigns')
    .select('emails_done, lead_count, status')
    .eq('id', params.campaignId)
    .single()

  if (error || !data) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  return NextResponse.json({
    emails_done: data.emails_done,
    lead_count: data.lead_count,
    status: data.status
  })
}

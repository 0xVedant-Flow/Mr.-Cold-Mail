import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'

// Vercel CRON: runs on 1st of every month at midnight UTC
// vercel.json → { "crons": [{ "path": "/api/cron/reset-usage", "schedule": "0 0 1 * *" }] }
export async function GET(req: NextRequest) {
  const authHeader = req.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const supabaseAdmin = createAdminClient()

  const { error } = await supabaseAdmin
    .from('profiles')
    .update({
      leads_used: 0,
      billing_reset: new Date().toISOString(),
    })
    .neq('plan', 'free')

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({
    success: true,
    reset_at: new Date().toISOString(),
  })
}

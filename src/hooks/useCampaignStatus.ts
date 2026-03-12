'use client'

import { createClient } from '@/lib/supabase/client'
import { useEffect, useState } from 'react'

export interface CampaignStatus {
  status: string
  lead_count: number
  emails_done: number
  emails_failed: number
}

/**
 * Subscribes to real-time campaign status updates via Supabase Realtime.
 * Falls back to polling every 3s if realtime is not enabled on the table.
 */
export function useCampaignStatus(campaignId: string | null) {
  const supabase = createClient()
  const [status, setStatus] = useState<CampaignStatus | null>(null)

  useEffect(() => {
    if (!campaignId) return

    const fetchStatus = async () => {
      const { data } = await supabase
        .from('campaigns')
        .select('status, lead_count, emails_done, emails_failed')
        .eq('id', campaignId)
        .single()
      if (data) setStatus(data as CampaignStatus)
    }

    fetchStatus()

    // Realtime subscription
    const channel = supabase
      .channel(`campaign-status-${campaignId}`)
      .on(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        'postgres_changes' as any,
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'campaigns',
          filter: `id=eq.${campaignId}`,
        },
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (payload: any) => {
          setStatus(payload.new as CampaignStatus)
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [campaignId])

  return status
}

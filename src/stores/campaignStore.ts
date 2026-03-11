import { create } from 'zustand'

export type LeadStatus = 'pending' | 'generating' | 'generated' | 'failed'

export interface EmailVariant {
  subject: string
  body: string
}

export interface Lead {
  id: string
  firstName: string
  lastName?: string
  email: string
  company: string
  role: string
  website?: string
  linkedinUrl?: string
  status: LeadStatus
  emailData?: EmailVariant
}

export interface Campaign {
  id: string
  name: string
  date: string
  status: 'Completed' | 'In Progress' | 'Draft' | 'Pending'
  leadsCount: number
  generatedCount: number
  tone?: string
  goal?: string
  instruction?: string
  leads: Lead[]
}

interface CampaignState {
  campaigns: Campaign[]
  addCampaign: (campaign: Campaign) => void
  updateCampaign: (id: string, data: Partial<Campaign>) => void
  getCampaignById: (id: string) => Campaign | undefined
  updateLead: (campaignId: string, leadId: string, leadData: Partial<Lead>) => void
}

const MOCK_CAMPAIGNS: Campaign[] = [
  {
    id: 'c_1',
    name: 'Series A Fintech Founders',
    date: 'Mar 10, 2026',
    status: 'Completed',
    leadsCount: 50,
    generatedCount: 50,
    leads: []
  },
  {
    id: 'c_2',
    name: 'SaaS HR Tools — March Batch',
    date: 'Mar 12, 2026',
    status: 'In Progress',
    leadsCount: 30,
    generatedCount: 12,
    leads: []
  },
  {
    id: 'c_3',
    name: 'Agency Client: TechFlow Inc',
    date: 'Mar 11, 2026',
    status: 'Draft',
    leadsCount: 100,
    generatedCount: 0,
    leads: []
  },
]

export const useCampaignStore = create<CampaignState>((set, get) => ({
  campaigns: MOCK_CAMPAIGNS,
  addCampaign: (campaign) => set((state) => ({ campaigns: [campaign, ...state.campaigns] })),
  updateCampaign: (id, data) => set((state) => ({
    campaigns: state.campaigns.map(c => c.id === id ? { ...c, ...data } : c)
  })),
  getCampaignById: (id) => get().campaigns.find(c => c.id === id),
  updateLead: (campaignId, leadId, leadData) => set((state) => ({
    campaigns: state.campaigns.map(c => {
      if (c.id === campaignId) {
        return {
          ...c,
          leads: c.leads.map(l => l.id === leadId ? { ...l, ...leadData } : l)
        }
      }
      return c
    })
  }))
}))

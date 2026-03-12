"use client"

import * as React from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  ArrowLeft, 
  Download, 
  Search, 
  Check, 
  RotateCcw, 
  Copy, 
  Sparkles, 
  ExternalLink, 
  AlertCircle, 
  Loader2,
  Mail,
  User as UserIcon,
  Monitor,
  MessageSquare,
  Calendar,
  Briefcase,
  Smile,
  Zap,
  ChevronRight,
  Info
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useToastStore } from '@/stores/toastStore'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'

export default function EmailEditorPage() {
  const { id } = useParams()
  const router = useRouter()
  const supabase = createClient()
  const addToast = useToastStore(state => state.addToast)

  const [campaign, setCampaign] = React.useState<any>(null)
  const [leads, setLeads] = React.useState<any[]>([])
  const [emails, setEmails] = React.useState<any[]>([])
  const [loading, setLoading] = React.useState(true)
  const [selectedLeadId, setSelectedLeadId] = React.useState<string | null>(null)
  const [subject, setSubject] = React.useState('')
  const [body, setBody] = React.useState('')
  const [savingStatus, setSavingStatus] = React.useState<'saved' | 'saving' | ''>('')
  const [search, setSearch] = React.useState('')

  const selectedLead = leads.find(l => l.id === selectedLeadId)
  const currentEmail = emails.find(e => e.lead_id === selectedLeadId)

  useEffect(() => {
    if (currentEmail) {
      setSubject(currentEmail.subject || '')
      setBody(currentEmail.body || '')
    } else {
      setSubject('')
      setBody('')
    }
    setSavingStatus('')
  }, [selectedLeadId, currentEmail])

  useEffect(() => {
    const fetchData = async () => {
      const { data: campData } = await supabase.from('campaigns').select('*').eq('id', id).single()
      if (campData) setCampaign(campData)

      const { data: leadsData } = await supabase.from('leads').select('*').eq('campaign_id', id).order('created_at', { ascending: true })
      if (leadsData) {
        setLeads(leadsData)
        if (leadsData.length > 0) setSelectedLeadId(leadsData[0].id)
      }

      const { data: emailsData } = await supabase.from('emails').select('id, lead_id, subject, body, is_edited')
      if (emailsData) setEmails(emailsData)

      setLoading(false)
    }
    if (id) fetchData()

    const pollInterval = setInterval(async () => {
      const { data: leadsData } = await supabase.from('leads').select('*').eq('campaign_id', id).order('created_at', { ascending: true })
      const { data: emailsData } = await supabase.from('emails').select('id, lead_id, subject, body, is_edited')
      if (leadsData) setLeads(leadsData)
      if (emailsData) setEmails(emailsData)
    }, 5000)

    return () => clearInterval(pollInterval)
  }, [id, supabase])

  useEffect(() => {
    if (!currentEmail && !selectedLeadId) return
    if (!selectedLead || selectedLead.status !== 'done') return

    setSavingStatus('saving')
    const timer = setTimeout(async () => {
      if (subject !== currentEmail?.subject || body !== currentEmail?.body) {
         await supabase.from('emails').upsert({
           id: currentEmail?.id,
           lead_id: selectedLeadId,
           subject,
           body,
           is_edited: true
         }, { onConflict: 'lead_id' })
         
         setEmails(prev => {
            const index = prev.findIndex(e => e.lead_id === selectedLeadId)
            if (index >= 0) {
              const newArr = [...prev]
              newArr[index] = { ...newArr[index], subject, body, is_edited: true }
              return newArr
            } else {
              return [...prev, { lead_id: selectedLeadId, subject, body, is_edited: true }]
            }
         })
      }
      setSavingStatus('saved')
      setTimeout(() => setSavingStatus(''), 2000)
    }, 1000)

    return () => clearTimeout(timer)
  }, [subject, body])

  const handleCopy = () => {
    navigator.clipboard.writeText(`Subject: ${subject}\n\n${body}`)
    addToast('success', 'Email copied to clipboard')
  }

  const handleExport = () => {
    if (emails.length === 0) {
      addToast('error', 'No emails to export yet')
      return
    }
    const header = ['First Name', 'Last Name', 'Email', 'Company', 'Subject', 'Body']
    const rows = leads.map(l => {
      const e = emails.find(em => em.lead_id === l.id)
      return [
        `"${l.first_name || ''}"`,
        `"${l.last_name || ''}"`,
        `"${l.email || ''}"`,
        `"${l.company || ''}"`,
        `"${(e?.subject || '').replace(/"/g, '""')}"`,
        `"${(e?.body || '').replace(/"/g, '""')}"`
      ].join(',')
    })
    const csvContent = "data:text/csv;charset=utf-8," + [header.join(','), ...rows].join('\n')
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement("a")
    link.setAttribute("href", encodedUri)
    link.setAttribute("download", `campaign_${campaign?.name || 'export'}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    addToast('success', 'Exported successfully')
  }

  const filteredLeads = leads.filter(l => 
    (l.first_name + l.last_name + l.email + l.company).toLowerCase().includes(search.toLowerCase())
  )

  if (loading) {
    return (
      <div className="fixed inset-0 bg-[#0B0F1A] flex items-center justify-center z-[100]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
          <p className="text-gray-500 font-medium">Loading editor...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-50 bg-[#0B0F1A] flex flex-col overflow-hidden">
      {/* HEADER */}
      <header className="h-16 flex items-center justify-between px-6 bg-[#111827] border-b border-white/5 shrink-0">
        <div className="flex items-center gap-4">
          <Link href="/campaigns">
            <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Campaigns
            </Button>
          </Link>
          <Separator orientation="vertical" className="h-6 bg-white/5" />
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 rounded-lg bg-blue-600/10 flex items-center justify-center text-blue-500">
               <Sparkles size={16} />
             </div>
             <h2 className="text-sm font-bold text-white tracking-tight">{campaign?.name}</h2>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Badge variant="outline" className="bg-blue-500/10 text-blue-400 border-blue-500/20 px-3 py-1 font-bold uppercase tracking-tighter">
            {campaign?.tone} Tone
          </Badge>
          <Button onClick={handleExport} className="bg-white text-black hover:bg-gray-200 font-bold px-5">
            <Download className="w-4 h-4 mr-2" />
            Export Results
          </Button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* LEADS PANEL */}
        <aside className="w-80 border-r border-white/5 bg-[#111827]/50 flex flex-col shrink-0">
          <div className="p-4 border-b border-white/5">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500" />
              <Input 
                placeholder="Search leads..." 
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-9 h-9 bg-white/5 border-white/5 text-xs text-white focus-visible:ring-blue-500/30"
              />
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto custom-scrollbar">
            {filteredLeads.map(lead => (
              <div 
                key={lead.id} 
                onClick={() => setSelectedLeadId(lead.id)}
                className={`flex items-center gap-3 px-4 py-3.5 cursor-pointer border-b border-white/5 transition-all relative ${
                  selectedLeadId === lead.id ? 'bg-blue-600/10' : 'hover:bg-white/5'
                }`}
              >
                {selectedLeadId === lead.id && <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-600" />}
                <div className={`w-2 h-2 rounded-full shrink-0 ${
                  lead.status === 'done' ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.4)]' :
                  lead.status === 'processing' ? 'bg-blue-500 animate-pulse' :
                  'bg-gray-700'
                }`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-white truncate">{lead.first_name || lead.email.split('@')[0]}</p>
                  <p className="text-[11px] text-gray-500 truncate mt-0.5 font-medium">{lead.company}</p>
                </div>
                {lead.status === 'done' && <Check size={14} className="text-green-500" />}
              </div>
            ))}
          </div>

          <div className="p-4 border-t border-white/5 bg-[#111827]">
             <div className="flex justify-between text-[10px] uppercase font-bold tracking-widest text-gray-500 mb-2">
               <span>Progress</span>
               <span>{leads.filter(l => l.status === 'done').length}/{leads.length}</span>
             </div>
             <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-blue-600 transition-all duration-500" 
                  style={{ width: `${(leads.filter(l => l.status === 'done').length / leads.length) * 100}%` }}
                />
             </div>
          </div>
        </aside>

        {/* EDITOR AREA */}
        <div className="flex-1 bg-[#0B0F1A] flex flex-col relative">
          <AnimatePresence mode="wait">
            {!selectedLead ? (
              <motion.div 
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex-1 flex flex-col items-center justify-center text-gray-500"
              >
                <div className="w-16 h-16 rounded-3xl bg-white/5 flex items-center justify-center mb-6">
                  <UserIcon size={32} />
                </div>
                <p className="font-bold">Select a lead to view results</p>
              </motion.div>
            ) : selectedLead.status !== 'done' ? (
              <motion.div 
                key="loading-lead"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex-1 flex flex-col items-center justify-center"
              >
                <Loader2 className="w-10 h-10 text-blue-500 animate-spin mb-6" />
                <p className="text-white font-bold text-xl">Creating Personalization...</p>
                <p className="text-gray-500 mt-2">AI is researching {selectedLead.company} and writing a tailored message.</p>
              </motion.div>
            ) : (
              <motion.div 
                key={selectedLead.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex-1 flex flex-col overflow-hidden"
              >
                {/* LEAD INFO HEADER */}
                <div className="p-8 bg-[#1F2937]/30 border-b border-white/5 flex flex-wrap items-center gap-6">
                   <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xl font-bold premium-glow">
                     {(selectedLead.first_name || 'U')[0]}
                   </div>
                   <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3">
                        <h3 className="text-2xl font-heading font-bold text-white">{selectedLead.first_name} {selectedLead.last_name}</h3>
                        {selectedLead.website && (
                          <Link href={selectedLead.website.startsWith('http') ? selectedLead.website : `https://${selectedLead.website}`} target="_blank" className="text-blue-400 hover:text-white transition-colors">
                            <ExternalLink size={16} />
                          </Link>
                        )}
                      </div>
                      <p className="text-gray-400 font-medium mt-1">{selectedLead.role} at <span className="text-white font-bold">{selectedLead.company}</span></p>
                   </div>
                   <div className="flex gap-4">
                      <div className="text-right">
                        <p className="text-[10px] uppercase font-bold text-gray-500 mb-1 tracking-widest">Status</p>
                        <Badge className="bg-green-500/10 text-green-500 border-green-500/20">Ready to send</Badge>
                      </div>
                   </div>
                </div>

                {/* EDITOR CONTENT */}
                <div className="flex-1 overflow-y-auto p-12 custom-scrollbar">
                  <div className="max-w-4xl mx-auto space-y-12">
                     <div className="space-y-4">
                        <div className="flex items-center justify-between ml-1">
                          <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Subject Line</label>
                          {savingStatus === 'saving' && <span className="text-[10px] text-blue-400 font-bold animate-pulse">Autosaving...</span>}
                          {savingStatus === 'saved' && <span className="text-[10px] text-green-500 font-bold">Saved!</span>}
                        </div>
                        <Input 
                          value={subject}
                          onChange={e => setSubject(e.target.value)}
                          className="h-14 text-xl font-bold bg-white/5 border-white/10 text-white focus-visible:ring-blue-500/50"
                        />
                     </div>

                     <div className="space-y-4">
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-widest ml-1">Email Body</label>
                        <textarea 
                          value={body}
                          onChange={e => setBody(e.target.value)}
                          className="w-full min-h-[400px] p-8 rounded-2xl bg-white/5 border border-white/10 text-lg leading-relaxed text-gray-200 focus:outline-none focus:border-blue-500/50 transition-colors resize-none font-body"
                        />
                     </div>
                  </div>
                </div>

                {/* FOOTER ACTIONS */}
                <div className="p-6 bg-[#111827] border-t border-white/5 flex items-center justify-between">
                   <div className="flex items-center gap-3">
                      <Button variant="outline" className="h-10 border-white/5 bg-white/5 text-gray-400 hover:text-white gap-2">
                        <RotateCcw size={14} />
                        Regenerate
                      </Button>
                      <Button variant="outline" className="h-10 border-white/5 bg-white/5 text-gray-400 hover:text-white gap-2">
                        <Sparkles size={14} className="text-blue-400" />
                        AI Improve
                      </Button>
                   </div>
                   <div className="flex items-center gap-3">
                      <div className="text-xs text-gray-500 font-bold mr-4 uppercase tracking-widest">
                        {body.split(/\s+/).filter(Boolean).length} Words
                      </div>
                      <Button onClick={handleCopy} className="h-11 bg-blue-600 hover:bg-blue-500 text-white font-bold px-8 shadow-lg shadow-blue-600/20">
                        <Copy size={16} className="mr-2" />
                        Copy Email
                      </Button>
                   </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* AI INSIGHTS PANEL */}
        <aside className="w-64 border-l border-white/5 bg-[#111827]/50 p-6 hidden xl:block">
           <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em] mb-8">AI Intelligence</h4>
           
           <div className="space-y-10">
              <section className="space-y-4">
                 <p className="text-xs font-bold text-white flex items-center gap-2">
                   <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                   Campaign Setup
                 </p>
                 <div className="space-y-3">
                    <div className="flex items-center gap-2.5 text-[13px] text-gray-400 font-medium">
                       <Smile size={14} className="text-blue-500" />
                       <span className="capitalize">{campaign?.tone} Tone</span>
                    </div>
                    <div className="flex items-center gap-2.5 text-[13px] text-gray-400 font-medium">
                       <Monitor size={14} className="text-blue-500" />
                       <span className="capitalize">{campaign?.goal?.replace('_', ' ')}</span>
                    </div>
                 </div>
              </section>

              {selectedLead?.scraped_context && (
                <section className="space-y-4">
                   <p className="text-xs font-bold text-white flex items-center gap-2">
                     <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                     Data Sources
                   </p>
                   <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-3">
                      <div className="flex items-center gap-2 text-xs text-gray-400">
                        <Check size={12} className="text-green-500" />
                        Website Analyzed
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-400">
                        <Check size={12} className="text-green-500" />
                        Company NLP
                      </div>
                   </div>
                </section>
              )}

              {campaign?.custom_instruction && (
                <section className="space-y-3">
                   <p className="text-xs font-bold text-white flex items-center gap-2">
                     <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                     Directives
                   </p>
                   <p className="text-[11px] leading-relaxed text-gray-500 italic px-1">
                     "{campaign.custom_instruction}"
                   </p>
                </section>
              )}
           </div>
        </aside>
      </div>
    </div>
  )
}

function useEffect(arg0: () => void, arg1: any[]) {
    return React.useEffect(arg0, arg1);
}

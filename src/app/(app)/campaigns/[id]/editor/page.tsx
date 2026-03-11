"use client"
import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { ArrowLeft, Edit2, Settings, Download, Search, Check, RotateCcw, Copy, ChevronLeft, ChevronRight, Sparkles, ExternalLink, Linkedin, AlertCircle, Loader2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useToastStore } from '@/stores/toastStore'

export default function EmailEditorPage() {
  const { id } = useParams()
  const supabase = createClient()
  const addToast = useToastStore(state => state.addToast)

  const [campaign, setCampaign] = useState<any>(null)
  const [leads, setLeads] = useState<any[]>([])
  const [emails, setEmails] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null)

  // Current selected lead & email
  const selectedLead = leads.find(l => l.id === selectedLeadId)
  const currentEmail = emails.find(e => e.lead_id === selectedLeadId)

  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [savingStatus, setSavingStatus] = useState<'saved' | 'saving' | ''>('')
  
  // Update local states when lead changes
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
      // Fetch Campaign
      const { data: campData } = await supabase.from('campaigns').select('*').eq('id', id).single()
      if (campData) setCampaign(campData)

      // Fetch Leads
      const { data: leadsData } = await supabase.from('leads').select('*').eq('campaign_id', id).order('created_at', { ascending: true })
      if (leadsData) {
        setLeads(leadsData)
        if (leadsData.length > 0) setSelectedLeadId(leadsData[0].id)
      }

      // Fetch Emails
      // Only emails belonging to this user's leads via RLS
      const { data: emailsData } = await supabase.from('emails').select('id, lead_id, subject, body, is_edited')
      if (emailsData) {
        // Technically this gets all emails they own, but we just merge what we need
        setEmails(emailsData)
      }

      setLoading(false)
    }
    if (id) fetchData()

    // Polling for live updates during generation
    const pollInterval = setInterval(async () => {
      const { data: leadsData } = await supabase.from('leads').select('*').eq('campaign_id', id).order('created_at', { ascending: true })
      const { data: emailsData } = await supabase.from('emails').select('id, lead_id, subject, body, is_edited')
      if (leadsData) setLeads(leadsData)
      if (emailsData) setEmails(emailsData)
    }, 5000)

    return () => clearInterval(pollInterval)
  }, [id, supabase])

  // Debounced Save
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
         
         // Only refetch the individual email or update local state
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subject, body])

  if (loading) {
    return (
      <div className="flex h-[calc(100vh-72px)] bg-gray-50 absolute inset-0 top-[72px] lg:left-[240px] z-50 items-center justify-center">
        <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
      </div>
    )
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(`Subject: ${subject}\n\n${body}`)
    addToast('success', 'Email copied to clipboard')
  }

  const generatedCount = leads.filter(l => l.status === 'done').length

  const handleGenerateFailed = async () => {
     addToast('info', 'Retrying failed leads...')
     await fetch('/api/generate/campaign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ campaignId: id })
     })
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

  return (
    <div className="flex flex-col h-[calc(100vh-72px)] bg-white absolute inset-0 top-[72px] lg:left-[240px] z-50">
      
      {/* TOP BAR MODIFICATION */}
      <div className="h-14 bg-white border-b border-gray-100 flex items-center justify-between px-6 flex-shrink-0">
        <div className="flex items-center">
          <Link href="/dashboard" className="text-sm text-gray-400 hover:text-gray-600 flex items-center transition">
            <ArrowLeft className="w-4 h-4 mr-1" />
            Dashboard
          </Link>
          <span className="text-gray-300 mx-2">/</span>
          <span className="text-sm text-gray-600 font-medium">{campaign?.name || 'Loading Campaign...'}</span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleExport} className="h-9 px-4 border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 rounded-lg text-sm font-semibold flex items-center transition">
            <Download className="w-4 h-4 mr-2" />
            Export All
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        
        {/* LEAD LIST PANEL (w-80) */}
        <div className="w-80 bg-gray-50 border-r border-gray-200 flex flex-col flex-shrink-0">
          <div className="h-14 px-4 flex items-center justify-between bg-white border-b border-gray-100 shrink-0">
            <h3 className="text-sm font-bold text-gray-900 font-heading">{leads.length} Leads</h3>
            <select className="text-xs border border-gray-200 rounded-lg px-2 py-1 bg-white outline-none cursor-pointer">
              <option>All</option>
            </select>
          </div>
          
          <div className="px-3 py-2 bg-white border-b border-gray-100 shrink-0">
            <div className="relative">
              <Search className="w-[12px] h-[12px] text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input placeholder="Search leads..." className="w-full h-8 bg-gray-50 rounded-lg border-0 text-sm pl-8 pr-3 outline-none" />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {leads.map(lead => (
              <div 
                key={lead.id} 
                onClick={() => setSelectedLeadId(lead.id)}
                className={`flex items-center gap-3 px-4 py-3 cursor-pointer border-b border-gray-50 transition-colors ${
                  selectedLeadId === lead.id ? 'bg-blue-50/70 border-l-2 border-l-blue-500' : 'hover:bg-blue-50/50'
                }`}
              >
                <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                  lead.status === 'done' ? 'bg-green-500' :
                  lead.status === 'processing' || lead.status === 'generating' ? 'bg-blue-500 animate-pulse' :
                  lead.status === 'failed' ? 'bg-red-500' : 'bg-gray-300'
                }`} />
                <div className="flex-1 min-w-0">
                  <div className={`text-sm font-semibold truncate ${selectedLeadId === lead.id ? 'text-blue-700' : 'text-gray-900'}`}>{lead.first_name || lead.email.split('@')[0]}</div>
                  <div className="text-xs text-gray-400 truncate mt-0.5">{lead.role} &middot; {lead.company}</div>
                </div>
                <div className="flex-shrink-0">
                  {lead.status === 'done' && <Check className="w-3.5 h-3.5 text-green-500" />}
                  {lead.status === 'failed' && <RotateCcw className="w-3 h-3 text-red-500 hover:text-red-600 transition" />}
                </div>
              </div>
            ))}
          </div>

          <div className="h-16 px-4 flex flex-col justify-center bg-white border-t border-gray-100 shrink-0">
            <div className="text-[11px] font-medium text-gray-400 text-center mb-2">{generatedCount} / {leads.length} generated</div>
            {leads.some(l => l.status === 'pending' || l.status === 'failed') && (
              <button 
                onClick={handleGenerateFailed}
                className="w-full h-8 flex items-center justify-center bg-blue-500 hover:bg-blue-600 text-white rounded font-bold text-xs transition"
              >
                ▶ Generate Remaining
              </button>
            )}
          </div>
        </div>

        {/* EMAIL EDITOR PANEL */}
        <div className="flex-1 flex flex-col min-w-0 bg-white relative">
          
          {selectedLead?.status === 'failed' ? (
            <div className="flex-1 flex flex-col items-center justify-center">
              <AlertCircle className="w-12 h-12 text-red-400 mb-4" />
              <h3 className="text-base font-bold text-gray-900 font-heading">Generation failed for this lead</h3>
              <p className="text-sm text-gray-500 mt-1">We couldn&apos;t generate the email using AI.</p>
              <div className="mt-6 flex gap-3">
                <button onClick={handleGenerateFailed} className="px-4 py-2 text-sm font-semibold text-blue-600 border border-blue-200 hover:bg-blue-50 rounded-lg">Retry AI</button>
              </div>
            </div>
          ) : (selectedLead?.status === 'pending' || selectedLead?.status === 'processing') ? (
            <div className="flex-1 flex flex-col items-center justify-center">
              <div className="w-10 h-10 border-4 border-blue-100 border-t-blue-500 rounded-full animate-spin mb-4"></div>
              <p className="text-sm font-medium text-gray-600">Generating personalized email...</p>
            </div>
          ) : selectedLead?.status === 'done' ? (
            <div className="flex-1 flex flex-col min-h-0">
              {/* Lead Info Bar */}
              <div className="h-16 px-6 flex items-center gap-4 bg-gray-50 border-b border-gray-100 shrink-0">
                <div className="w-10 h-10 rounded-full bg-blue-500 text-white text-sm font-bold flex items-center justify-center shrink-0 uppercase">
                  {(selectedLead?.first_name || selectedLead?.email || 'U')[0]}
                </div>
                <div>
                  <div className="text-base font-bold text-gray-900 font-heading">{selectedLead?.first_name || 'No Name'} {selectedLead?.last_name}</div>
                  <div className="text-sm text-gray-500">{selectedLead?.role} at {selectedLead?.company}</div>
                </div>
                {selectedLead?.website && (
                  <a href={selectedLead?.website.startsWith('http') ? selectedLead.website : `https://${selectedLead.website}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 ml-4 text-blue-500 hover:text-blue-600 cursor-pointer">
                    <ExternalLink className="w-3 h-3" />
                    <span className="text-sm border-b leading-tight hover:border-transparent transition">{selectedLead?.website}</span>
                  </a>
                )}
                
                <div className="ml-auto flex gap-2">
                  {selectedLead?.scraped_context && (
                    <span className="bg-green-50 text-green-700 border border-green-200 text-xs font-semibold rounded-full px-3 py-1 flex items-center">
                      <Check className="w-3 h-3 mr-1" /> Website scraped
                    </span>
                  )}
                  <span className="bg-blue-50 text-blue-700 border border-blue-200 text-xs font-semibold rounded-full px-3 py-1 capitalize">
                    {campaign?.tone || 'Friendly'}
                  </span>
                </div>
              </div>

              {/* Compose Area */}
              <div className="flex-col flex flex-1 w-full bg-white relative">
                 <div className="flex-1 overflow-y-auto px-8 py-6 pb-20">
                    <div className="flex items-center gap-3 mb-3">
                      <span className="text-xs font-semibold text-gray-400 w-12 text-right">To:</span>
                      <span className="text-sm text-gray-500">{selectedLead?.email || 'N/A'}</span>
                    </div>
                    <div className="flex items-center gap-3 pb-5 border-b border-gray-100">
                      <span className="text-xs font-semibold text-gray-400 w-12 text-right">Subject:</span>
                      <input 
                        value={subject} 
                        onChange={(e) => setSubject(e.target.value)}
                        className="flex-1 text-lg font-semibold text-gray-900 border-0 outline-none bg-transparent" 
                      />
                    </div>
                    <div className="mt-5 w-full">
                      <textarea 
                        value={body} 
                        onChange={(e) => setBody(e.target.value)}
                        className="w-full min-h-[300px] border-0 outline-none resize-none bg-transparent text-[15px] text-gray-800 leading-relaxed font-body" 
                      />
                    </div>
                 </div>
                 
                 {/* Footer Absolute positioned info */}
                 <div className="absolute bottom-6 right-8 flex items-center gap-4">
                    {savingStatus === 'saving' && <span className="text-xs text-gray-400">Saving...</span>}
                    {savingStatus === 'saved' && <span className="text-xs text-green-600 font-medium tracking-wide">Saved ✓</span>}
                    <span className="text-xs text-blue-600 font-medium tracking-wide bg-blue-50 px-3 py-1 rounded-full">{body.split(' ').filter(word => word.length > 0).length} words</span>
                 </div>
              </div>

              {/* Bottom Action Bar */}
              <div className="h-16 px-6 flex items-center justify-between border-t border-gray-100 bg-white shrink-0">
                <div className="flex items-center gap-2">
                  <button className="h-9 px-3 border border-gray-200 hover:bg-gray-50 text-gray-700 rounded-lg text-sm font-semibold flex items-center transition">
                    <RotateCcw className="w-3.5 h-3.5 mr-1.5" /> Regenerate
                  </button>
                  <button className="h-9 px-3 border border-gray-200 hover:bg-gray-50 text-gray-700 rounded-lg text-sm font-semibold flex items-center transition">
                    <Sparkles className="w-3.5 h-3.5 mr-1.5 text-blue-500" /> Improve ▾
                  </button>
                </div>
                <div className="flex items-center gap-3">
                  <button onClick={handleCopy} className="h-9 px-3 bg-blue-500 hover:bg-blue-600 text-white shadow shadow-blue-500/20 rounded-lg text-sm font-semibold flex items-center transition">
                    <Copy className="w-3.5 h-3.5 mr-1.5" /> Copy Email
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
               Select a lead to view their personalized email.
            </div>
          )}
        </div>

        {/* AI CONTEXT PANEL */}
        <div className="w-56 bg-gray-50 border-l border-gray-100 flex flex-col flex-shrink-0">
          <div className="px-4 pt-4 pb-2">
            <h4 className="text-[10px] text-gray-400 uppercase tracking-widest font-semibold">AI Context Used</h4>
          </div>
          <div className="px-4 space-y-2.5 mt-1">
            <div className="flex items-start gap-2 text-xs font-medium text-gray-600">
              <Check className="w-[12px] h-[12px] text-green-500 shrink-0 mt-[2px]" />
              <span className="leading-snug">Tone: <span className="capitalize">{campaign?.tone || 'Friendly'}</span></span>
            </div>
            <div className="flex items-start gap-2 text-xs font-medium text-gray-600">
              <Check className="w-[12px] h-[12px] text-green-500 shrink-0 mt-[2px]" />
              <span className="leading-snug">Goal: <span className="capitalize">{campaign?.goal?.replace('_', ' ') || 'Start Conversation'}</span></span>
            </div>
            {selectedLead?.scraped_context && (
              <div className="flex items-start gap-2 text-xs font-medium text-gray-600">
                <Check className="w-[12px] h-[12px] text-green-500 shrink-0 mt-[2px]" />
                <span className="leading-snug">Scraped {selectedLead?.company} website</span>
              </div>
            )}
            {campaign?.custom_instruction && (
               <div className="flex items-start gap-2 text-xs font-medium text-gray-600">
                 <Check className="w-[12px] h-[12px] text-blue-500 shrink-0 mt-[2px]" />
                 <span className="leading-snug text-gray-500 line-clamp-3 italic">"{campaign.custom_instruction}"</span>
               </div>
            )}
          </div>
        </div>

      </div>
    </div>
  )
}

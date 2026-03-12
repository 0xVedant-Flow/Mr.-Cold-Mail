"use client"

import * as React from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Check, 
  UploadCloud, 
  Download, 
  Lightbulb, 
  Briefcase, 
  Smile, 
  Zap, 
  MessageSquare, 
  Calendar, 
  Monitor, 
  X, 
  Clock,
  ArrowRight,
  ArrowLeft,
  Loader2,
  Sparkles
} from 'lucide-react'
import { useDropzone } from 'react-dropzone'
import Papa from 'papaparse'
import { createClient } from '@/lib/supabase/client'
import { useAuthStore } from '@/stores/authStore'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'

export default function NewCampaignWizard() {
  const router = useRouter()
  const { user } = useAuthStore()
  const supabase = createClient()

  const [step, setStep] = React.useState(1)
  const [name, setName] = React.useState('')
  const [file, setFile] = React.useState<File | null>(null)
  const [leads, setLeads] = React.useState<any[]>([])
  
  const [tone, setTone] = React.useState('Friendly')
  const [goal, setGoal] = React.useState('Start Conversation')
  const [instruction, setInstruction] = React.useState('')
  const [isGenerating, setIsGenerating] = React.useState(false)
  const [generatedCount, setGeneratedCount] = React.useState(0)
  const [generateError, setGenerateError] = React.useState<string | null>(null)
  const pollRef = React.useRef<ReturnType<typeof setInterval> | null>(null)
  const timeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  const onDrop = React.useCallback((acceptedFiles: File[]) => {
    const uploadedFile = acceptedFiles[0]
    setFile(uploadedFile)
    
    Papa.parse(uploadedFile, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => setLeads(results.data)
    })
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop, 
    accept: { 'text/csv': ['.csv'] }, 
    maxFiles: 1 
  })

  const stopPolling = () => {
    if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null }
    if (timeoutRef.current) { clearTimeout(timeoutRef.current); timeoutRef.current = null }
  }

  const handleGenerate = async () => {
    if (!user) return
    setIsGenerating(true)
    setGenerateError(null)
    setGeneratedCount(0)
    try {
      // 1. Create campaign row
      const { data: campaign, error: campaignError } = await supabase
        .from('campaigns')
        .insert({
          user_id: user.id,
          name: name,
          tone: tone.toLowerCase(),
          goal: goal.toLowerCase().replace(/ /g, '_'),
          custom_instruction: instruction,
          status: 'processing',
          lead_count: leads.length
        })
        .select()
        .single()

      if (campaignError || !campaign) throw new Error(campaignError?.message || 'Failed to create campaign')

      // 2. Insert leads
      const formattedLeads = leads.map(l => ({
        campaign_id: campaign.id,
        first_name: l.first_name || l.firstName || '',
        last_name: l.last_name || l.lastName || '',
        email: l.email || '',
        company: l.company || '',
        role: l.role || l.title || '',
        website: l.website || l.url || '',
        linkedin_url: l.linkedin_url || l.linkedin || '',
        status: 'pending'
      }))

      const { error: leadsError } = await supabase
        .from('leads')
        .insert(formattedLeads)

      if (leadsError) throw new Error(leadsError.message)

      // 3. Kick off generation (fire-and-forget — backend processes inline)
      fetch('/api/generate/campaign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ campaignId: campaign.id })
      }).catch(e => console.error('Generation request error:', e))

      // 4. Poll for progress every 2 seconds
      pollRef.current = setInterval(async () => {
        try {
          const res = await fetch(`/api/generate/status/${campaign.id}`)
          if (res.ok) {
            const data = await res.json()
            setGeneratedCount(data.emails_done ?? 0)
            if (data.status === 'completed') {
              stopPolling()
              setIsGenerating(false)
              router.push(`/campaigns/${campaign.id}/editor`)
            }
          }
        } catch (e) {
          console.error('Poll error:', e)
        }
      }, 2000)

      // 5. Safety timeout — stop after 5 minutes max
      timeoutRef.current = setTimeout(() => {
        stopPolling()
        setIsGenerating(false)
        setGenerateError('Generation timed out. Please check your campaign or try again.')
      }, 5 * 60 * 1000)

    } catch (err: unknown) {
      console.error('handleGenerate error:', err)
      const msg = err instanceof Error ? err.message : 'Something went wrong'
      setGenerateError(msg)
      setIsGenerating(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto pb-12">
      {/* HEADER */}
      <div className="mb-12">
        <Link href="/campaigns" className="inline-flex items-center gap-2 text-gray-500 hover:text-white transition-colors mb-6 group">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to campaigns
        </Link>
        <h2 className="text-3xl font-heading font-bold text-white tracking-tight">Create New Campaign</h2>
        <p className="text-gray-500 mt-2">Personalized AI outreach at scale. Just 3 simple steps.</p>
      </div>

      {/* STEP PROGRESS */}
      <div className="flex items-center gap-4 mb-10">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex-1">
            <div className={`h-1 rounded-full mb-3 transition-colors duration-300 ${
              step >= s ? 'bg-blue-600' : 'bg-white/5'
            }`} />
            <span className={`text-xs font-bold uppercase tracking-wider ${
              step === s ? 'text-white' : 'text-gray-600'
            }`}>
              Step {s}
            </span>
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          <Card className="bg-[#1F2937] border-white/5 overflow-hidden">
            <CardContent className="p-8 md:p-12">
              
              {/* STEP 1: NAME */}
              {step === 1 && (
                <div className="space-y-8">
                  <div>
                    <span className="text-xs font-bold text-blue-500 uppercase tracking-[0.2em] mb-3 block">Basics</span>
                    <h3 className="text-2xl font-heading font-bold text-white leading-tight">Name your outreach campaign</h3>
                    <p className="text-gray-500 mt-2">Choose a name that reflects your target audience.</p>
                  </div>
                  
                  <div className="space-y-4">
                    <Input 
                      value={name} 
                      onChange={e => setName(e.target.value)}
                      placeholder="e.g. Fintech CEOs — Q2 Outreach" 
                      className="h-14 text-lg bg-white/5 border-white/5 focus-visible:ring-blue-500/50 text-white" 
                      maxLength={80}
                    />
                    <div className="flex justify-between items-center text-xs">
                      <div className="flex items-center gap-2 text-blue-400 bg-blue-400/10 px-3 py-1.5 rounded-full">
                        <Lightbulb size={12} />
                        <span>Try including specific segment & date</span>
                      </div>
                      <span className="text-gray-500 font-mono">{name.length}/80</span>
                    </div>
                  </div>

                  <div className="pt-6 flex justify-end">
                    <Button 
                      disabled={!name.trim()} 
                      onClick={() => setStep(2)}
                      className="bg-blue-600 hover:bg-blue-500 text-white px-8 h-12 font-bold rounded-xl"
                    >
                      Next: Upload Leads
                      <ArrowRight className="ml-2 w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}

              {/* STEP 2: UPLOAD */}
              {step === 2 && (
                <div className="space-y-8">
                  <div>
                    <span className="text-xs font-bold text-blue-500 uppercase tracking-[0.2em] mb-3 block">Data</span>
                    <h3 className="text-2xl font-heading font-bold text-white leading-tight">Import your leads</h3>
                    <p className="text-gray-500 mt-2">Upload a CSV file. We'll extract first name, email, and company.</p>
                  </div>

                  {!file ? (
                    <div {...getRootProps()} className={`w-full py-16 rounded-2xl border-2 border-dashed transition-all cursor-pointer ${
                      isDragActive ? 'border-blue-500 bg-blue-500/5' : 'border-white/10 bg-white/5 hover:border-white/20'
                    }`}>
                      <input {...getInputProps()} />
                      <div className="flex flex-col items-center text-center">
                        <div className="w-16 h-16 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500 mb-6">
                          <UploadCloud size={32} />
                        </div>
                        <p className="text-lg font-bold text-white">Click or drag CSV here</p>
                        <p className="text-sm text-gray-500 mt-2 max-w-xs px-6">Maximum file size 5MB. Column headers should be descriptive.</p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      <div className="bg-green-500/10 border border-green-500/20 rounded-2xl p-6 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center text-green-500">
                            <Check size={24} />
                          </div>
                          <div>
                            <p className="font-bold text-white">{file.name}</p>
                            <p className="text-sm text-green-500 font-medium">{leads.length} leads successfully detected</p>
                          </div>
                        </div>
                        <Button variant="ghost" size="icon" onClick={() => setFile(null)} className="text-gray-500 hover:text-white">
                          <X size={20} />
                        </Button>
                      </div>

                      {leads.length > 0 && (
                        <div className="rounded-xl border border-white/5 overflow-hidden">
                          <div className="bg-white/5 px-4 py-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Preview (Top 3)</div>
                          <div className="divide-y divide-white/5">
                            {leads.slice(0, 3).map((l, i) => (
                              <div key={i} className="px-4 py-3 text-sm grid grid-cols-3 gap-4">
                                <span className="text-white font-medium truncate">{l.first_name || l.firstName || '—'}</span>
                                <span className="text-gray-400 truncate">{l.email}</span>
                                <span className="text-gray-500 truncate text-right">{l.company || '—'}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="pt-6 flex justify-between gap-4">
                    <Button variant="ghost" onClick={() => setStep(1)} className="text-gray-400 hover:text-white hover:bg-white/5 px-8 h-12 font-bold">
                      Back
                    </Button>
                    <Button 
                      disabled={!file} 
                      onClick={() => setStep(3)}
                      className="bg-blue-600 hover:bg-blue-500 text-white px-8 h-12 font-bold rounded-xl"
                    >
                      Next: AI Settings
                      <ArrowRight className="ml-2 w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}

              {/* STEP 3: AI CONFIG */}
              {step === 3 && (
                <div className="space-y-10">
                  <div>
                    <span className="text-xs font-bold text-blue-500 uppercase tracking-[0.2em] mb-3 block">Intelligence</span>
                    <h3 className="text-2xl font-heading font-bold text-white leading-tight">Configure AI Behavior</h3>
                    <p className="text-gray-500 mt-2">Define how the AI should engage with your leads.</p>
                  </div>

                  <div className="grid md:grid-cols-2 gap-10">
                    <div className="space-y-6">
                      <div className="space-y-4">
                        <label className="text-sm font-bold text-gray-300 ml-1">Outreach Tone</label>
                        <div className="grid grid-cols-1 gap-3">
                          {[
                            { id: 'Friendly', icon: Smile, desc: 'Conversational and warm' },
                            { id: 'Professional', icon: Briefcase, desc: 'Formal and business focus' },
                            { id: 'Direct', icon: Zap, desc: 'Short, impactful messages' }
                          ].map(t => (
                            <div 
                              key={t.id} 
                              onClick={() => setTone(t.id)}
                              className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex items-center gap-4 ${
                                tone === t.id ? 'border-blue-500 bg-blue-500/10' : 'border-white/5 bg-white/5 hover:border-white/10'
                              }`}
                            >
                              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${tone === t.id ? 'bg-blue-500/20 text-blue-400' : 'bg-white/5 text-gray-500'}`}>
                                <t.icon size={20} />
                              </div>
                              <div>
                                <p className={`font-bold transition-colors ${tone === t.id ? 'text-white' : 'text-gray-400'}`}>{t.id}</p>
                                <p className="text-xs text-gray-500">{t.desc}</p>
                              </div>
                              {tone === t.id && <Check className="ml-auto w-4 h-4 text-blue-500" />}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-8 text-left">
                       <div className="space-y-4">
                        <label className="text-sm font-bold text-gray-300 ml-1">Email Goal</label>
                        <div className="grid grid-cols-1 gap-3">
                            {[
                              { id: 'Start Conversation', icon: MessageSquare, desc: 'Get a quick reply' },
                              { id: 'Book a Call', icon: Calendar, desc: 'Schedule a meeting' },
                              { id: 'Request Demo', icon: Monitor, desc: 'Showcase product' }
                            ].map(g => (
                              <div 
                                key={g.id} 
                                onClick={() => setGoal(g.id)}
                                className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex items-center gap-4 ${
                                  goal === g.id ? 'border-blue-500 bg-blue-500/10' : 'border-white/5 bg-white/5 hover:border-white/10'
                                }`}
                              >
                                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${goal === g.id ? 'bg-blue-500/20 text-blue-400' : 'bg-white/5 text-gray-500'}`}>
                                  <g.icon size={20} />
                                </div>
                                <p className={`font-bold transition-colors ${goal === g.id ? 'text-white' : 'text-gray-400'}`}>{g.id}</p>
                                {goal === g.id && <Check className="ml-auto w-4 h-4 text-blue-500" />}
                              </div>
                            ))}
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div className="flex justify-between items-center ml-1">
                          <label className="text-sm font-bold text-gray-300">Your Offer Context</label>
                          <span className="text-[10px] uppercase font-bold text-blue-500 tracking-tighter">Optional</span>
                        </div>
                        <Textarea 
                          value={instruction} 
                          onChange={e => setInstruction(e.target.value)}
                          placeholder="Describe your value prop briefly..."
                          className="h-32 bg-white/5 border-white/5 text-white placeholder:text-gray-700 focus-visible:ring-blue-500/50 resize-none"
                          maxLength={300}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-8 border-t border-white/5 flex justify-between gap-4">
                    <Button variant="ghost" onClick={() => setStep(2)} className="text-gray-400 hover:text-white hover:bg-white/5 px-8 h-12 font-bold">
                      Back
                    </Button>
                    <Button 
                      disabled={isGenerating} 
                      onClick={handleGenerate}
                      className="bg-blue-600 hover:bg-blue-500 text-white flex-1 h-12 font-bold rounded-xl shadow-lg shadow-blue-600/20"
                    >
                      🚀 Launch & Generate Emails
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </AnimatePresence>

      {/* ERROR TOAST */}
      {generateError && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-red-900/90 border border-red-500/40 text-white rounded-2xl px-6 py-4 shadow-2xl flex items-center gap-4 max-w-md w-full backdrop-blur-md">
          <span className="text-sm flex-1">{generateError}</span>
          <button onClick={() => setGenerateError(null)} className="text-red-300 hover:text-white flex-shrink-0">
            <X size={18} />
          </button>
        </div>
      )}

      {/* GENERATING OVERLAY */}
      {isGenerating && (
        <div className="fixed inset-0 bg-[#0B0F1A]/90 backdrop-blur-xl flex items-center justify-center z-50 p-6">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-lg bg-[#1F2937] border border-white/10 rounded-3xl p-10 md:p-16 text-center shadow-2xl overflow-hidden relative"
          >
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-blue-600 via-indigo-500 to-blue-600 animate-pulse" />
            
            <div className="w-20 h-20 mx-auto rounded-3xl bg-blue-500/10 flex items-center justify-center text-blue-500 mb-10 border border-blue-500/20">
               <Loader2 className="w-10 h-10 animate-spin" />
            </div>

            <h3 className="text-3xl font-heading font-bold text-white mb-2">Generating Outreach</h3>
            <p className="text-gray-400 mb-10">AI is researching each company and writing personalized emails...</p>

            <div className="space-y-6">
              <div className="flex justify-between items-end mb-2">
                <div className="text-left">
                  <span className="text-4xl font-heading font-extrabold text-white">{generatedCount}</span>
                  <span className="text-gray-500 text-lg ml-2">/ {leads.length}</span>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-[0.2em]">{Math.round((generatedCount / leads.length) * 100)}%</span>
                </div>
              </div>
              <Progress value={(generatedCount / leads.length) * 100} className="h-2 bg-white/5" />
            </div>

            <div className="mt-12 p-4 bg-white/5 rounded-2xl flex items-center justify-center gap-3">
              <Sparkles size={16} className="text-blue-400 animate-pulse" />
              <p className="text-xs text-gray-400 font-medium tracking-wide">Powered by GPT-4o mini &amp; Firecrawl</p>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}

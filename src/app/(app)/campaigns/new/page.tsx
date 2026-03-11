"use client"
import React, { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Check, UploadCloud, Download, Lightbulb, Briefcase, Smile, Zap, MessageSquare, Calendar, Monitor, X, Clock } from 'lucide-react'
import { useDropzone } from 'react-dropzone'
import Papa from 'papaparse'
import { createClient } from '@/lib/supabase/client'
import { useAuthStore } from '@/stores/authStore'

export default function NewCampaignWizard() {
  const router = useRouter()
  const { user } = useAuthStore()
  const supabase = createClient()

  const [step, setStep] = useState(1)
  const [name, setName] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [leads, setLeads] = useState<any[]>([])
  
  const [tone, setTone] = useState('Friendly')
  const [goal, setGoal] = useState('Start Conversation')
  const [instruction, setInstruction] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedCount, setGeneratedCount] = useState(0)

  // DROPZONE
  const onDrop = useCallback((acceptedFiles: File[]) => {
    const uploadedFile = acceptedFiles[0]
    setFile(uploadedFile)
    
    Papa.parse(uploadedFile, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => setLeads(results.data)
    })
  }, [])
  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, accept: { 'text/csv': ['.csv'] }, maxFiles: 1 })

  const handleGenerate = async () => {
    if (!user) return
    setIsGenerating(true)
    try {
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

      if (campaignError || !campaign) throw campaignError

      // Bulk insert leads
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

      if (leadsError) throw leadsError

      // Trigger generation endpoint
      fetch('/api/generate/campaign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ campaignId: campaign.id })
      })

      // Poll progress
      const pollInterval = setInterval(async () => {
        try {
          const res = await fetch(`/api/generate/status/${campaign.id}`)
          if (res.ok) {
            const data = await res.json()
            setGeneratedCount(data.emails_done)
            if (data.emails_done >= data.lead_count && data.lead_count > 0) {
              clearInterval(pollInterval)
              setIsGenerating(false)
              router.push(`/campaigns/${campaign.id}/editor`)
            }
          }
        } catch (e) {
          console.error(e)
        }
      }, 2000)

    } catch (err) {
      console.error(err)
      setIsGenerating(false)
      alert('Failed to launch campaign')
    }
  }

  return (
    <div className="flex flex-col items-center max-w-2xl mx-auto py-8">
      {/* STEP PROGRESS */}
      <div className="w-full mb-10 flex items-center justify-center gap-0">
        {[1, 2, 3].map((s, i) => (
          <React.Fragment key={s}>
            <div className="flex flex-col items-center relative z-10">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
                step > s ? 'bg-green-500 text-white' : step === s ? 'bg-blue-500 text-white' : 'bg-white border-2 border-gray-200 text-gray-400'
              }`}>
                {step > s ? <Check className="w-4 h-4" /> : s}
              </div>
              <span className={`text-xs mt-1 absolute top-9 whitespace-nowrap ${step === s ? 'text-gray-900 font-semibold' : 'text-gray-400'}`}>
                {s === 1 ? 'Campaign Setup' : s === 2 ? 'Upload Leads' : 'AI Settings'}
              </span>
            </div>
            {i < 2 && (
              <div className={`flex-1 h-0.5 transition-colors -mx-4 z-0 ${step > s ? 'bg-blue-500' : 'bg-gray-200'}`} />
            )}
          </React.Fragment>
        ))}
      </div>

      <div className="w-full bg-white rounded-2xl shadow-sm border border-gray-100 p-12 mt-4">
        
        {/* STEP 1 */}
        {step === 1 && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div className="text-xs text-blue-500 uppercase tracking-widest font-semibold">STEP 1 OF 3</div>
            <h2 className="font-heading text-[28px] font-bold text-gray-900 mt-2">Name your campaign</h2>
            <p className="text-gray-500 text-base mt-2">Be descriptive — include the audience segment and date.</p>
            
            <input 
              value={name} onChange={e => setName(e.target.value)}
              placeholder="e.g. Series A Fintech Founders — March 2026" 
              className="mt-8 w-full h-14 text-lg rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-0 px-4 outline-none transition" 
              maxLength={80}
            />
            <div className="text-right text-xs text-gray-400 mt-1.5">{name.length} / 80</div>

            <div className="mt-6 bg-amber-50 border-l-[3px] border-amber-400 rounded-lg p-4 flex items-start gap-2">
              <Lightbulb className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm text-amber-800 font-medium">Good: &apos;YC Batch W25 Founders — March&apos;</p>
                <p className="text-xs text-amber-600 mt-0.5">Avoid: &apos;leads1&apos; or &apos;new campaign&apos;</p>
              </div>
            </div>

            <div className="mt-8 flex justify-end">
              <button 
                disabled={!name.trim()} 
                onClick={() => setStep(2)}
                className="bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-lg h-11 px-6 flex items-center transition disabled:opacity-50"
              >
                Continue &rarr;
              </button>
            </div>
          </div>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
            <h2 className="font-heading text-[28px] font-bold text-gray-900">Upload your leads</h2>
            <p className="text-gray-500 text-base mt-2">We&apos;ll process each row and generate an email for every lead.</p>

            {!file ? (
              <>
                <div {...getRootProps()} className={`mt-8 w-full h-52 rounded-xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all ${isDragActive ? 'border-blue-500 bg-blue-100' : 'border-blue-300 bg-blue-50/50 hover:bg-blue-50 hover:border-blue-400'}`}>
                  <input {...getInputProps()} />
                  {isDragActive ? (
                    <p className="text-blue-600 font-bold text-lg">Drop it here!</p>
                  ) : (
                    <>
                      <UploadCloud className="w-12 h-12 text-blue-400 mb-3" />
                      <p className="text-base font-semibold text-gray-700">Drag & drop your CSV file here</p>
                      <p className="text-gray-400 text-sm mt-1">or</p>
                      <p className="text-blue-500 text-sm underline cursor-pointer">Browse Files</p>
                      <p className="text-xs text-gray-400 mt-3">.csv files only • Max 5MB</p>
                    </>
                  )}
                </div>
                
                <a href="#" className="mt-3 flex items-center gap-1.5 text-blue-500 text-sm hover:underline w-fit">
                  <Download className="w-3.5 h-3.5" /> Download CSV Template
                </a>

                <div className="mt-6 bg-gray-50 border border-gray-200 rounded-xl p-5">
                  <p className="text-sm font-semibold text-gray-700">Required columns:</p>
                  <div className="mt-2 flex gap-2 flex-wrap">
                    {['first_name', 'email', 'company', 'role'].map(c => <span key={c} className="bg-gray-800 text-gray-100 text-xs font-mono px-2.5 py-1 rounded-md">{c}</span>)}
                  </div>
                  <p className="text-sm font-semibold text-gray-700 mt-3">Optional:</p>
                  <div className="mt-2 flex gap-2 flex-wrap">
                    {['website', 'linkedin_url'].map(c => <span key={c} className="bg-gray-400 text-white text-xs font-mono px-2.5 py-1 rounded-md">{c}</span>)}
                  </div>
                </div>
              </>
            ) : (
              <div className="mt-8">
                <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Check className="w-5 h-5 text-green-500" />
                    <span className="text-sm font-semibold text-green-800">{file.name} — {leads.length} leads detected</span>
                  </div>
                  <button onClick={() => setFile(null)} className="text-gray-400 hover:text-gray-600"><X className="w-4 h-4" /></button>
                </div>
                
                {leads.length > 0 && (
                  <div className="mt-4 bg-white border border-gray-200 rounded-xl overflow-hidden text-sm">
                    <div className="grid grid-cols-5 bg-gray-50 px-4 py-2 font-semibold text-gray-600 border-b">
                      <div>#</div><div>First Name</div><div className="col-span-2">Email</div><div>Company</div>
                    </div>
                    {leads.slice(0, 5).map((l, i) => (
                      <div key={i} className="grid grid-cols-5 px-4 py-2 border-b last:border-0 text-gray-600">
                         <div>{i+1}</div><div>{l.first_name || l.firstName || '-'}</div><div className="col-span-2 truncate">{l.email}</div><div className="truncate">{l.company}</div>
                      </div>
                    ))}
                    {leads.length > 5 && (
                      <div className="text-gray-400 text-sm text-center py-3 bg-gray-50">...and {leads.length - 5} more leads</div>
                    )}
                  </div>
                )}
              </div>
            )}

            <div className="mt-8 flex justify-between">
              <button onClick={() => setStep(1)} className="bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 rounded-lg h-11 px-6 font-semibold transition">&larr; Back</button>
              <button disabled={!file} onClick={() => setStep(3)} className="bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-lg h-11 px-6 transition disabled:opacity-50">Continue &rarr;</button>
            </div>
          </div>
        )}

        {/* STEP 3 */}
        {step === 3 && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
            <h2 className="font-heading text-[28px] font-bold text-gray-900">Configure AI behavior</h2>
            <p className="text-gray-500 text-base mt-2">These settings apply to all emails in this campaign.</p>

            {/* TONE */}
            <div className="mt-8">
              <label className="block text-sm font-semibold text-gray-700 mb-3">Email tone</label>
              <div className="grid grid-cols-3 gap-3 w-full">
                {[
                  { id: 'Professional', icon: Briefcase, desc: 'Formal and business-focused' },
                  { id: 'Friendly', icon: Smile, desc: 'Warm, conversational' },
                  { id: 'Direct', icon: Zap, desc: 'Short and to the point' }
                ].map(t => (
                  <div key={t.id} onClick={() => setTone(t.id)} className={`relative p-4 rounded-xl border-2 cursor-pointer transition-all ${tone === t.id ? 'border-blue-500 bg-blue-50/50 block' : 'border-gray-200 bg-white hover:border-gray-300'}`}>
                     {tone === t.id && <Check className="w-4 h-4 text-blue-500 absolute top-3 right-3" />}
                     <t.icon className={`w-6 h-6 mb-2 ${tone === t.id ? 'text-blue-500' : 'text-gray-500'}`} />
                     <div className="text-sm font-bold text-gray-900">{t.id}</div>
                     <div className="text-xs text-gray-500 mt-0.5 leading-tight">{t.desc}</div>
                   </div>
                ))}
              </div>
            </div>

            {/* GOAL */}
            <div className="mt-6">
              <label className="block text-sm font-semibold text-gray-700 mb-3">Email goal</label>
              <div className="grid grid-cols-3 gap-3 w-full">
                {[
                  { id: 'Book a Call', icon: Calendar, title: 'BOOK A CALL', desc: 'Schedule a meeting' },
                  { id: 'Start Conversation', icon: MessageSquare, title: 'START CONVERSATION', desc: 'Get a reply' },
                  { id: 'Request Demo', icon: Monitor, title: 'REQUEST DEMO', desc: 'Show the product' }
                ].map(g => (
                  <div key={g.id} onClick={() => setGoal(g.id)} className={`relative p-4 rounded-xl border-2 cursor-pointer transition-all ${goal === g.id ? 'border-blue-500 bg-blue-50/50 block' : 'border-gray-200 bg-white hover:border-gray-300'}`}>
                     {goal === g.id && <Check className="w-4 h-4 text-blue-500 absolute top-3 right-3" />}
                     <div className="text-xs font-bold text-gray-900 leading-tight">{g.title}</div>
                     <div className="text-[11px] text-gray-500 mt-1 leading-tight">{g.desc}</div>
                   </div>
                ))}
              </div>
            </div>

            {/* CUSTOM INSTRUCTION */}
            <div className="mt-6">
              <div className="flex items-baseline gap-2 mb-1.5">
                <label className="text-sm font-semibold text-gray-700">Your offer</label>
                <span className="text-xs text-blue-600">Helps AI write more relevant emails</span>
              </div>
              <textarea 
                value={instruction} onChange={e => setInstruction(e.target.value)}
                placeholder="e.g. We help SaaS companies reduce churn by 30% using automated customer health scoring and in-app nudges..."
                className="w-full h-24 rounded-xl border border-gray-200 p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none transition"
                maxLength={300}
              />
              <div className="text-right text-xs text-gray-400 mt-1">{instruction.length} / 300</div>
            </div>

            <div className="mt-6 bg-gray-50 border border-gray-200 rounded-xl p-4">
              <div className="text-xs text-gray-500 uppercase tracking-wide font-semibold">Ready to generate:</div>
              <div className="text-base font-bold text-gray-900 mt-1">{leads.length || 0} leads &times; {tone} tone &times; {goal}</div>
              <div className="flex items-center gap-1.5 mt-2">
                <Clock className="w-3.5 h-3.5 text-green-500" />
                <span className="text-sm text-green-600 font-medium">Estimated: ~{Math.ceil((leads.length || 0) * 2)} seconds</span>
              </div>
            </div>

            <div className="mt-8 flex justify-between gap-4">
              <button disabled={isGenerating} onClick={() => setStep(2)} className="bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 rounded-lg h-12 px-6 font-semibold transition">&larr; Back</button>
              <button disabled={isGenerating} onClick={handleGenerate} className="flex-1 bg-blue-500 hover:bg-blue-600 text-white font-bold rounded-lg h-12 shadow shadow-blue-500/20 text-base transition disabled:opacity-50">🚀 Generate Emails</button>
            </div>
          </div>
        )}
      </div>

      {/* GENERATING OVERLAY */}
      {isGenerating && (
        <div className="fixed inset-0 bg-navy-900/80 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-2xl p-12 w-[480px] text-center animate-in zoom-in-95 duration-200">
            <div className="w-14 h-14 mx-auto border-4 border-blue-100 border-t-blue-500 rounded-full animate-spin"></div>
            <h3 className="font-heading text-[22px] font-bold text-gray-900 mt-6">Generating your emails...</h3>
            <div className="mt-4 flex items-baseline justify-center gap-2">
              <span className="text-5xl font-extrabold text-blue-600 font-heading">{generatedCount}</span>
              <span className="text-xl text-gray-400"> / {leads.length || 0} emails done</span>
            </div>
            <div className="mt-4 w-full h-2 bg-gray-100 rounded-full overflow-hidden">
               <div className="h-full bg-blue-500 transition-all duration-500" style={{ width: `${(generatedCount / Math.max(leads.length, 1)) * 100}%` }}></div>
            </div>
            <div className="mt-4 text-sm text-gray-400 italic">📡 Scraping websites & processing context...</div>
            <div className="text-xs text-gray-400 mt-2">~{Math.max(0, Math.ceil(leads.length * 2) - generatedCount * 2)} seconds remaining</div>
            <button className="mt-8 text-gray-400 text-sm underline hover:text-gray-600">Please Wait</button>
          </div>
        </div>
      )}
    </div>
  )
}

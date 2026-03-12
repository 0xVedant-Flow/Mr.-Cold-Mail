"use client"

import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Camera, 
  Lock, 
  Loader2, 
  User as UserIcon, 
  Bell, 
  Shield, 
  Mail,
  Building,
  Save,
  CheckCircle2,
  Sparkles,
  Info,
  Briefcase
} from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { useToastStore } from '@/stores/toastStore'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Switch } from '@/components/ui/switch'

export default function SettingsPage() {
  const { user, profile, setProfile } = useAuthStore()
  const addToast = useToastStore(state => state.addToast)
  const supabase = createClient()

  const [offer, setOffer] = React.useState('')
  const [fullName, setFullName] = React.useState('')
  const [companyName, setCompanyName] = React.useState('')
  const [roleTitle, setRoleTitle] = React.useState('')
  const [loading, setLoading] = React.useState(true)
  const [saving, setSaving] = React.useState(false)
  const [savingProfile, setSavingProfile] = React.useState(false)
  const [newPassword, setNewPassword] = React.useState('')
  const [changingPassword, setChangingPassword] = React.useState(false)

  React.useEffect(() => {
    const fetchProfile = async () => {
      if (!user) return
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()
      
      if (data) {
        setOffer(data.offer_text || '')
        setFullName(data.full_name || '')
        setCompanyName(data.company_name || '')
        setRoleTitle(data.role_title || '')
        setProfile(data)
      }
      setLoading(false)
    }
    fetchProfile()
  }, [user])

  const handleSaveOffer = async () => {
    if (!user) return
    setSaving(true)
    const { error } = await supabase
      .from('profiles')
      .update({ offer_text: offer })
      .eq('id', user.id)
      
    setSaving(false)
    if (error) {
      addToast('error', 'Failed to save offer context')
    } else {
      addToast('success', 'AI context saved successfully')
    }
  }

  const handleSaveProfile = async () => {
    if (!user) return
    setSavingProfile(true)
    const { error } = await supabase
      .from('profiles')
      .update({ full_name: fullName, company_name: companyName, role_title: roleTitle })
      .eq('id', user.id)

    setSavingProfile(false)
    if (error) {
      addToast('error', 'Failed to save profile')
    } else {
      addToast('success', 'Profile updated successfully')
    }
  }

  const handleChangePassword = async () => {
    if (!newPassword || newPassword.length < 8) {
      addToast('error', 'Password must be at least 8 characters')
      return
    }
    setChangingPassword(true)
    const { error } = await supabase.auth.updateUser({ password: newPassword })
    setChangingPassword(false)
    if (error) {
      addToast('error', error.message)
    } else {
      addToast('success', 'Password changed successfully')
      setNewPassword('')
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
        <p className="text-gray-500 font-medium">Loading settings...</p>
      </div>
    )
  }

  const initials = fullName
    ? fullName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : (user?.email?.[0] ?? 'U').toUpperCase()

  return (
    <div className="max-w-4xl mx-auto pb-20">
      <div className="mb-10">
        <h2 className="text-3xl font-heading font-bold text-white tracking-tight">Settings</h2>
        <p className="text-gray-500 mt-2">Manage your profile, company context, and preferences.</p>
      </div>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="bg-white/5 border border-white/5 p-1 h-12 rounded-xl mb-10 overflow-x-auto inline-flex whitespace-nowrap">
          <TabsTrigger value="profile" className="px-6 rounded-lg data-[state=active]:bg-blue-600 data-[state=active]:text-white">
            <UserIcon className="w-4 h-4 mr-2" />
            Profile
          </TabsTrigger>
          <TabsTrigger value="ai-context" className="px-6 rounded-lg data-[state=active]:bg-blue-600 data-[state=active]:text-white">
            <Sparkles className="w-4 h-4 mr-2" />
            AI Context
          </TabsTrigger>
          <TabsTrigger value="security" className="px-6 rounded-lg data-[state=active]:bg-blue-600 data-[state=active]:text-white">
            <Shield className="w-4 h-4 mr-2" />
            Security
          </TabsTrigger>
          <TabsTrigger value="notifications" className="px-6 rounded-lg data-[state=active]:bg-blue-600 data-[state=active]:text-white">
            <Bell className="w-4 h-4 mr-2" />
            Notifications
          </TabsTrigger>
        </TabsList>

        <AnimatePresence mode="wait">
          {/* PROFILE TAB */}
          <TabsContent value="profile" className="space-y-6">
            <Card className="bg-[#1F2937] border-white/5">
              <CardHeader className="pb-8">
                <CardTitle className="text-xl font-heading font-bold text-white">Public Profile</CardTitle>
                <CardDescription className="text-gray-500 font-medium">This is how you'll be identified in the system.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-8">
                <div className="flex flex-col md:flex-row items-center gap-8 p-6 rounded-2xl bg-white/5 border border-white/5">
                  <div className="relative group">
                    <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-3xl font-bold text-white shadow-xl shadow-blue-600/20">
                      {profile?.avatar_url ? (
                        <img src={profile.avatar_url} alt="Avatar" className="w-full h-full rounded-3xl object-cover" />
                      ) : (
                        initials
                      )}
                    </div>
                    <button className="absolute inset-0 bg-black/60 rounded-3xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Camera className="w-6 h-6 text-white" />
                    </button>
                  </div>
                  <div className="flex-1 text-center md:text-left">
                    <h4 className="text-lg font-bold text-white mb-1">Your Avatar</h4>
                    <p className="text-sm text-gray-500 mb-4 font-medium">Upload a professional headshot. Square, min 400x400px.</p>
                    <div className="flex items-center gap-3 justify-center md:justify-start">
                      <Button className="bg-white text-black hover:bg-gray-200 font-bold h-9" disabled>Upload Photo</Button>
                    </div>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-300 ml-1">Full Name</label>
                    <div className="relative">
                      <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                      <Input 
                        value={fullName} 
                        onChange={e => setFullName(e.target.value)}
                        placeholder="Alex Johnson"
                        className="pl-10 h-11 bg-white/5 border-white/5 text-white" 
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-300 ml-1">Company Name</label>
                    <div className="relative">
                      <Building className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                      <Input 
                        value={companyName} 
                        onChange={e => setCompanyName(e.target.value)}
                        placeholder="Acme Corp"
                        className="pl-10 h-11 bg-white/5 border-white/5 text-white" 
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-300 ml-1">Your Role/Title</label>
                    <div className="relative">
                      <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                      <Input 
                        value={roleTitle} 
                        onChange={e => setRoleTitle(e.target.value)}
                        placeholder="Head of Sales"
                        className="pl-10 h-11 bg-white/5 border-white/5 text-white" 
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-300 ml-1">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                      <Input 
                        disabled 
                        value={user?.email || ''} 
                        className="pl-10 h-11 bg-white/5 border-white/5 text-gray-500 cursor-not-allowed opacity-70" 
                      />
                      <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-600" />
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-white/5 flex justify-end">
                  <Button 
                    onClick={handleSaveProfile} 
                    disabled={savingProfile}
                    className="bg-blue-600 hover:bg-blue-500 text-white font-bold h-11 px-8"
                  >
                    {savingProfile ? <Loader2 className="animate-spin w-4 h-4 mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                    Save Changes
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* AI CONTEXT TAB */}
          <TabsContent value="ai-context" className="space-y-6">
            <Card className="bg-[#1F2937] border-white/5">
              <CardHeader className="pb-8">
                <CardTitle className="text-xl font-heading font-bold text-white flex items-center gap-3">
                   <Sparkles className="text-blue-500" size={20} />
                   Core Offering Context
                </CardTitle>
                <CardDescription className="text-gray-500 font-medium">This is injected into every AI generation. Be specific about your offer and target audience.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="p-4 bg-blue-600/10 border border-blue-500/20 rounded-xl flex gap-3">
                   <Info className="w-5 h-5 text-blue-400 shrink-0" />
                   <p className="text-xs text-blue-400 leading-relaxed">
                     Describe your value proposition, problem you solve, and unique differentiator. The more specific, the better the emails will be.
                   </p>
                </div>

                <div className="space-y-3">
                   <Textarea 
                      value={offer}
                      onChange={(e) => setOffer(e.target.value)}
                      placeholder="e.g. We help B2B SaaS companies reduce churn by 30% through AI-personalized onboarding sequences. We work with Series A+ startups..."
                      className="min-h-[200px] bg-white/5 border-white/10 text-white p-6 rounded-2xl focus-visible:ring-blue-500/30 text-lg leading-relaxed placeholder:text-gray-700 font-body"
                      maxLength={500}
                   />
                   <div className="flex justify-between items-center px-1">
                      <span className="text-[10px] uppercase font-bold text-gray-600 tracking-widest">{offer.length} / 500 Characters</span>
                      <Button 
                        onClick={handleSaveOffer} 
                        disabled={saving}
                        className="bg-blue-600 hover:bg-blue-500 h-10 px-8 font-bold shadow-lg shadow-blue-600/20"
                      >
                         {saving ? <Loader2 className="animate-spin w-4 h-4" /> : 'Save AI Context'}
                      </Button>
                   </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* NOTIFICATIONS TAB */}
          <TabsContent value="notifications">
            <Card className="bg-[#1F2937] border-white/5">
              <CardHeader>
                <CardTitle className="text-xl font-heading font-bold text-white">Notification Preferences</CardTitle>
                <CardDescription className="text-gray-500 font-medium">Control how and when we reach out to you.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-1">
                {[
                  { id: 'camp', label: 'Campaign completion', sub: 'Receive an email once AI finishes all personalization.', active: true },
                  { id: 'usage', label: 'Monthly usage alerts', sub: 'Get notified when you reach 80% and 100% of your credits.', active: true },
                  { id: 'prod', label: 'Product announcements', sub: 'Occasional emails about new features and templates.', active: false },
                  { id: 'billing', label: 'Billing & Invoices', sub: 'Auto-forward payment receipts to your work email.', active: true }
                ].map((item, i) => (
                  <div key={item.id} className={`flex items-center justify-between py-6 ${i !== 3 ? 'border-b border-white/5' : ''}`}>
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-white">{item.label}</p>
                      <p className="text-xs text-gray-500 font-medium">{item.sub}</p>
                    </div>
                    <Switch defaultChecked={item.active} className="data-[state=checked]:bg-blue-600" />
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* SECURITY TAB */}
          <TabsContent value="security">
             <Card className="bg-[#1F2937] border-white/5">
              <CardHeader>
                <CardTitle className="text-xl font-heading font-bold text-white">Authentication & Security</CardTitle>
                <CardDescription className="text-gray-500 font-medium">Protect your account and data integrity.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-8">
                <div className="space-y-4">
                  <label className="text-sm font-bold text-gray-300">Change Password</label>
                  <div className="flex gap-4 max-w-md">
                    <Input
                      type="password"
                      value={newPassword}
                      onChange={e => setNewPassword(e.target.value)}
                      placeholder="New password (min 8 chars)"
                      className="h-11 bg-white/5 border-white/5 text-white flex-1"
                    />
                    <Button
                      onClick={handleChangePassword}
                      disabled={changingPassword}
                      className="bg-blue-600 hover:bg-blue-500 text-white font-bold h-11 px-6"
                    >
                      {changingPassword ? <Loader2 className="animate-spin w-4 h-4" /> : 'Update'}
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <div className="p-6 rounded-2xl bg-white/5 border border-white/5 space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-green-500/10 flex items-center justify-center text-green-500">
                           <CheckCircle2 size={16} />
                        </div>
                        <h4 className="text-sm font-bold text-white">Session Active</h4>
                      </div>
                      <p className="text-xs text-gray-500 leading-relaxed font-medium">You are currently authenticated via Supabase Auth.</p>
                   </div>
                   <div className="p-6 rounded-2xl bg-white/5 border border-white/5 space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-gray-500/10 flex items-center justify-center text-gray-500">
                           <Lock size={16} />
                        </div>
                        <h4 className="text-sm font-bold text-white">Two-factor auth</h4>
                      </div>
                      <p className="text-xs text-gray-500 leading-relaxed font-medium">Add an extra layer of security to your account with 2FA.</p>
                      <Button variant="outline" className="h-9 text-xs border-white/5 bg-white/5 text-gray-400 font-bold w-full" disabled>Coming Soon</Button>
                   </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </AnimatePresence>
      </Tabs>
    </div>
  )
}

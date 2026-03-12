"use client"

import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Plus, 
  Info, 
  X, 
  Briefcase, 
  Shield, 
  Users, 
  Mail, 
  Clock, 
  MoreHorizontal,
  ArrowRight,
  ShieldCheck,
  Search,
  CheckCircle2
} from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export default function TeamPage() {
  const { user } = useAuthStore()
  const [isInviteOpen, setIsInviteOpen] = React.useState(false)
  const [inviteRole, setInviteRole] = React.useState('Admin')

  return (
    <div className="max-w-5xl mx-auto space-y-10 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-heading font-bold text-white tracking-tight">Workspace Team</h2>
          <p className="text-gray-500 mt-2">Manage access and collaborate with your revenue team.</p>
        </div>
        <Button 
          onClick={() => setIsInviteOpen(true)}
          className="bg-blue-600 hover:bg-blue-500 text-white font-bold h-12 px-6 rounded-xl shadow-lg shadow-blue-600/20"
        >
          <Plus className="w-5 h-5 mr-2" />
          Invite Member
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-[#1F2937] border-white/5 p-6 flex items-center gap-4">
           <div className="w-12 h-12 rounded-xl bg-blue-600/10 flex items-center justify-center text-blue-500">
             <Users size={24} />
           </div>
           <div>
             <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Team Size</p>
             <h4 className="text-xl font-bold text-white">2 / 5 <span className="text-xs text-gray-600 ml-1">Seats Used</span></h4>
           </div>
        </Card>
        <Card className="bg-[#1F2937] border-white/5 p-6 flex items-center gap-4">
           <div className="w-12 h-12 rounded-xl bg-green-600/10 flex items-center justify-center text-green-500">
             <ShieldCheck size={24} />
           </div>
           <div>
             <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Status</p>
             <h4 className="text-xl font-bold text-white">Verified <span className="text-xs text-gray-600 ml-1">Workspace</span></h4>
           </div>
        </Card>
        <Card className="bg-[#1F2937] border-white/5 p-6 flex items-center gap-4">
           <div className="w-12 h-12 rounded-xl bg-indigo-600/10 flex items-center justify-center text-indigo-500">
             <Plus size={24} />
           </div>
           <div>
             <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Available</p>
             <h4 className="text-xl font-bold text-white">3 Seats <span className="text-xs text-gray-600 ml-1">Remaining</span></h4>
           </div>
        </Card>
      </div>

      <Card className="bg-[#1F2937] border-white/5">
        <CardHeader className="flex flex-row items-center justify-between border-b border-white/5 pb-6">
          <CardTitle className="text-lg font-heading font-bold text-white">Team Members</CardTitle>
          <div className="relative w-64">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
             <Input placeholder="Filter members..." className="pl-10 h-10 bg-white/5 border-white/5 text-xs text-white" />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-white/5">
              <TableRow className="border-white/5 hover:bg-transparent">
                <TableHead className="text-gray-400 font-bold uppercase text-[10px] h-12">Member</TableHead>
                <TableHead className="text-gray-400 font-bold uppercase text-[10px] h-12">Role</TableHead>
                <TableHead className="text-gray-400 font-bold uppercase text-[10px] h-12">Joined</TableHead>
                <TableHead className="text-right text-gray-400 font-bold uppercase text-[10px] h-12 px-6">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {/* MEMBER: YOU */}
              <TableRow className="border-white/5 hover:bg-white/5 transition-colors group">
                <TableCell className="py-5">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-sm font-bold shadow-lg shadow-blue-500/20">
                      AJ
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white flex items-center gap-2">
                        Alex Johnson
                        <Badge className="bg-white/5 text-gray-500 text-[9px] uppercase font-bold border-0 px-1.5 py-0">You</Badge>
                      </p>
                      <p className="text-xs text-gray-500 font-medium">alex@growthlab.io</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge className="bg-blue-600/10 text-blue-400 border-blue-500/20 font-bold">Admin</Badge>
                </TableCell>
                <TableCell className="text-xs text-gray-500 font-medium">Mar 1, 2026</TableCell>
                <TableCell className="text-right px-6">—</TableCell>
              </TableRow>

              {/* MEMBER: OTHERS */}
              <TableRow className="border-white/5 hover:bg-white/5 transition-colors group">
                <TableCell className="py-5">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-500 text-sm font-bold border border-emerald-500/10">
                      MT
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white">Maria Torres</p>
                      <p className="text-xs text-gray-500 font-medium">maria@growthlab.io</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className="bg-white/0 border-white/5 text-gray-400 font-bold">Member</Badge>
                </TableCell>
                <TableCell className="text-xs text-gray-500 font-medium">Mar 8, 2026</TableCell>
                <TableCell className="text-right px-6">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-white">
                        <MoreHorizontal size={16} />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="bg-[#1F2937] border-white/10 text-gray-300">
                      <DropdownMenuItem className="cursor-pointer">Change Role</DropdownMenuItem>
                      <DropdownMenuItem className="cursor-pointer text-red-400">Remove from Team</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>

              {/* MEMBER: PENDING */}
              <TableRow className="border-white/5 bg-blue-600/[0.02] hover:bg-white/5 transition-colors group italic">
                <TableCell className="py-5">
                  <div className="flex items-center gap-4 opacity-70">
                    <div className="w-10 h-10 rounded-xl border border-dashed border-gray-700 bg-white/5 flex items-center justify-center text-gray-600">
                      <Clock size={16} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-300">james@startup.com</p>
                      <p className="text-xs text-blue-500/70 font-bold uppercase tracking-widest text-[9px] mt-0.5">Invite Pending</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="opacity-70">Member</TableCell>
                <TableCell className="text-xs text-gray-600 font-medium opacity-70">Sent 2 days ago</TableCell>
                <TableCell className="text-right px-6">
                   <div className="flex items-center justify-end gap-2">
                     <Button variant="ghost" size="sm" className="text-blue-500/70 hover:text-blue-400 hover:bg-blue-500/5 h-8 text-[11px] font-bold">Resend</Button>
                     <Button variant="ghost" size="sm" className="text-gray-500 hover:text-gray-300 h-8 text-[11px] font-bold">Cancel</Button>
                   </div>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Invite Modal */}
      <AnimatePresence>
        {isInviteOpen && (
          <div className="fixed inset-0 bg-[#0B0F1A]/80 backdrop-blur-xl flex items-center justify-center z-[100] p-6">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-lg bg-[#1F2937] border border-white/10 rounded-3xl p-8 shadow-2xl overflow-hidden relative"
            >
              <div className="flex justify-between items-center mb-8">
                 <h3 className="text-2xl font-heading font-bold text-white">Invite Team Member</h3>
                 <Button variant="ghost" size="icon" onClick={() => setIsInviteOpen(false)} className="text-gray-500 hover:text-white rounded-full">
                   <X size={20} />
                 </Button>
              </div>

              <div className="space-y-8">
                 <div className="space-y-3">
                    <label className="text-sm font-bold text-gray-400 ml-1">Email Address</label>
                    <div className="relative">
                       <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                       <Input placeholder="name@company.com" className="h-14 bg-white/5 border-white/10 text-white pl-12 text-lg focus-visible:ring-blue-500/40" />
                    </div>
                 </div>

                 <div className="space-y-4">
                    <label className="text-sm font-bold text-gray-400 ml-1">Member Role</label>
                    <div className="grid grid-cols-1 gap-3">
                       <div 
                        onClick={() => setInviteRole('Admin')}
                        className={`p-5 rounded-2xl border-2 transition-all cursor-pointer flex items-center gap-4 ${
                          inviteRole === 'Admin' ? 'border-blue-500 bg-blue-500/10' : 'border-white/5 bg-white/5 hover:border-white/10'
                        }`}
                       >
                         <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-lg ${
                           inviteRole === 'Admin' ? 'bg-blue-600 text-white' : 'bg-white/5 text-gray-500'
                         }`}>
                            <Shield size={20} />
                         </div>
                         <div>
                            <p className="font-bold text-white">Administrator</p>
                            <p className="text-xs text-gray-500 font-medium">Full access to billing & team settings.</p>
                         </div>
                         {inviteRole === 'Admin' && <CheckCircle2 className="ml-auto text-blue-500" size={20} />}
                       </div>

                       <div 
                        onClick={() => setInviteRole('Member')}
                        className={`p-5 rounded-2xl border-2 transition-all cursor-pointer flex items-center gap-4 ${
                          inviteRole === 'Member' ? 'border-blue-500 bg-blue-500/10' : 'border-white/5 bg-white/5 hover:border-white/10'
                        }`}
                       >
                         <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-lg ${
                           inviteRole === 'Member' ? 'bg-blue-600 text-white' : 'bg-white/5 text-gray-500'
                         }`}>
                            <Briefcase size={20} />
                         </div>
                         <div>
                            <p className="font-bold text-white">Regular Member</p>
                            <p className="text-xs text-gray-500 font-medium">Can manage campaigns and view templates.</p>
                         </div>
                         {inviteRole === 'Member' && <CheckCircle2 className="ml-auto text-blue-500" size={20} />}
                       </div>
                    </div>
                 </div>

                 <div className="flex gap-4 pt-4">
                    <Button variant="ghost" onClick={() => setIsInviteOpen(false)} className="h-14 flex-1 text-gray-400 font-bold hover:bg-white/5">Cancel</Button>
                    <Button onClick={() => setIsInviteOpen(false)} className="h-14 flex-[1.5] bg-blue-600 hover:bg-blue-500 text-white font-bold shadow-lg shadow-blue-600/30">
                      Send Invitation
                      <ArrowRight className="ml-2 w-4 h-4" />
                    </Button>
                 </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}

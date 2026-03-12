"use client"

import * as React from 'react'
import { motion } from 'framer-motion'
import { 
  FileText, 
  Plus, 
  MoreHorizontal, 
  ArrowRight,
  Sparkles,
  Search,
  Zap,
  Smile,
  Briefcase,
  Monitor,
  MessageSquare,
  Calendar,
  Filter
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const SAMPLE_TEMPLATES = [
  { 
    id: 1, 
    name: 'Agency Growth Engine', 
    tone: 'Direct', 
    goal: 'Book a Call', 
    content: 'Focus on high-growth agencies. Highlight time saved and improved client ROI through automated outreach.', 
    usage: 12,
    icon: Zap,
    color: 'text-orange-400'
  },
  { 
    id: 2, 
    name: 'Founder to Founder', 
    tone: 'Friendly', 
    goal: 'Start Conversation', 
    content: 'Warm introduction focusing on shared challenges in the early-stage SaaS journey.', 
    usage: 24,
    icon: Smile,
    color: 'text-blue-400'
  }
]

export default function TemplatesPage() {
  const [search, setSearch] = React.useState("")

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-heading font-bold text-white tracking-tight">Templates</h2>
          <p className="text-gray-500 mt-1">Reusable configurations for consistent outreach quality.</p>
        </div>
        <Button className="bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-lg shadow-blue-600/20 px-6 h-12">
          <Plus className="w-5 h-5 mr-2" />
          Create Template
        </Button>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <Input 
            placeholder="Search templates..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 h-11 bg-white/5 border-white/5 text-white focus-visible:ring-blue-500/50"
          />
        </div>
        <Button variant="outline" className="h-11 border-white/5 bg-white/5 text-gray-400 hover:text-white gap-2">
          <Filter size={16} />
          All Tones
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {SAMPLE_TEMPLATES.map((t, i) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="group h-full bg-[#1F2937] border-white/5 hover:border-blue-500/50 transition-all cursor-pointer flex flex-col relative overflow-hidden">
              <div className="absolute top-0 right-0 p-3 opacity-0 group-hover:opacity-100 transition-opacity">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-white">
                      <MoreHorizontal size={16} />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="bg-[#1F2937] border-white/10 text-gray-300">
                    <DropdownMenuItem className="cursor-pointer">Edit Template</DropdownMenuItem>
                    <DropdownMenuItem className="cursor-pointer">Duplicate</DropdownMenuItem>
                    <DropdownMenuItem className="text-red-400">Delete</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              <CardHeader className="pb-4">
                <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center mb-4 transition-colors group-hover:bg-blue-600/10">
                  <t.icon className={`w-6 h-6 ${t.color}`} />
                </div>
                <CardTitle className="text-lg font-heading font-bold text-white group-hover:text-blue-400 transition-colors">
                  {t.name}
                </CardTitle>
                <div className="flex gap-2 mt-2">
                  <Badge variant="outline" className="bg-white/5 border-white/5 text-[10px] uppercase font-bold text-gray-400">
                    {t.tone}
                  </Badge>
                  <Badge variant="outline" className="bg-white/5 border-white/5 text-[10px] uppercase font-bold text-gray-400">
                    {t.goal}
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="flex-1 flex flex-col">
                <p className="text-sm text-gray-500 leading-relaxed line-clamp-3 mb-8 italic">
                  "{t.content}"
                </p>
                
                <div className="mt-auto pt-6 border-t border-white/5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex -space-x-2">
                      {[1,2,3].map(u => (
                        <div key={u} className="w-6 h-6 rounded-full border-2 border-[#1F2937] bg-white/10 flex items-center justify-center text-[8px] font-bold text-gray-400">
                           {String.fromCharCode(64 + u)}
                        </div>
                      ))}
                    </div>
                    <span className="text-[10px] font-bold text-gray-600 uppercase tracking-widest ml-1">Used {t.usage} times</span>
                  </div>
                  <Button variant="ghost" size="sm" className="text-blue-400 hover:text-white hover:bg-blue-600/10 font-bold p-0">
                    Use Now
                    <ArrowRight className="ml-2 w-3 h-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}

        {/* Empty Placeholder / Add Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="h-full"
        >
          <Card className="h-full bg-white/5 border-2 border-dashed border-white/10 hover:border-blue-500/30 transition-all cursor-pointer flex flex-col items-center justify-center p-8 min-h-[250px] group">
            <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-gray-500 mb-4 group-hover:bg-blue-600 group-hover:text-white transition-all">
              <Plus size={24} />
            </div>
            <p className="font-bold text-gray-500 group-hover:text-white transition-colors">Add New Template</p>
          </Card>
        </motion.div>
      </div>

      <div className="mt-12 bg-blue-600/10 border border-blue-500/20 rounded-2xl p-8 flex flex-col md:flex-row items-center gap-6">
         <div className="w-14 h-14 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-600/30 shrink-0">
           <Sparkles size={24} />
         </div>
         <div className="flex-1 text-center md:text-left">
           <h4 className="text-lg font-bold text-white mb-2">Need a tailored outreach strategy?</h4>
           <p className="text-gray-400 text-sm">Save your most successful AI settings here to reuse across different campaigns easily.</p>
         </div>
         <Button className="bg-white text-black hover:bg-gray-200 font-bold px-8 h-11 shrink-0">
           Create Blueprint
         </Button>
      </div>
    </div>
  )
}

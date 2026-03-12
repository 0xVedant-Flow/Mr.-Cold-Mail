"use client"

import * as React from 'react'
import { motion } from 'framer-motion'
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  Mail, 
  MousePointer2, 
  Inbox,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
  Search,
  Filter,
  Download
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts'

const ANALYTICS_DATA = [
  { name: 'Mon', target: 400, response: 24, sent: 240 },
  { name: 'Tue', target: 300, response: 18, sent: 198 },
  { name: 'Wed', target: 500, response: 32, sent: 330 },
  { name: 'Thu', target: 450, response: 28, sent: 280 },
  { name: 'Fri', target: 600, response: 45, sent: 410 },
  { name: 'Sat', target: 200, response: 12, sent: 120 },
  { name: 'Sun', target: 150, response: 8, sent: 90 },
]

export default function AnalyticsPage() {
  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-heading font-bold text-white tracking-tight">Intelligence & Analytics</h2>
          <p className="text-gray-500 mt-1">Real-time performance metrics of your AI personalized campaigns.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="h-11 border-white/5 bg-white/5 text-gray-400 hover:text-white gap-2 px-5">
             <Download size={16} />
             Export Report
          </Button>
          <Button className="bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-lg shadow-blue-600/20 px-6 h-11">
            <Filter className="w-4 h-4 mr-2" />
            Last 30 Days
          </Button>
        </div>
      </div>

      {/* STATS CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Emails Generated', value: '1,284', change: '+12.5%', icon: Sparkles, color: 'text-blue-500' },
          { label: 'Avg. Open Rate', value: '68.2%', change: '+5.2%', icon: MousePointer2, color: 'text-indigo-500' },
          { label: 'Reply Performance', value: '14.8%', change: '-1.4%', icon: Inbox, color: 'text-purple-500', isDown: true },
          { label: 'Leads Processed', value: '2,490', change: '+8.1%', icon: Users, color: 'text-emerald-500' }
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="bg-[#1F2937] border-white/5 hover:border-white/10 transition-colors">
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className={`w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center ${stat.color}`}>
                    <stat.icon size={20} />
                  </div>
                  <div className={`flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-full ${
                    stat.isDown ? 'bg-red-500/10 text-red-400' : 'bg-green-500/10 text-green-400'
                  }`}>
                    {stat.isDown ? <ArrowDownRight size={10} /> : <ArrowUpRight size={10} />}
                    {stat.change}
                  </div>
                </div>
                <p className="text-2xl font-bold text-white mb-1">{stat.value}</p>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-widest">{stat.label}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* CHARTS SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 bg-[#1F2937] border-white/5">
          <CardHeader>
            <CardTitle className="text-lg font-heading font-bold text-white">Generation Activity</CardTitle>
            <CardDescription className="text-gray-500 font-medium">Daily AI email creation volume vs goals.</CardDescription>
          </CardHeader>
          <CardContent className="h-[400px] pt-10 pb-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={ANALYTICS_DATA}>
                <defs>
                  <linearGradient id="colorSent" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#6B7280', fontSize: 12 }} 
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#6B7280', fontSize: 12 }} 
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1F2937', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff' }}
                  itemStyle={{ color: '#3B82F6' }}
                />
                <Area type="monotone" dataKey="sent" stroke="#3B82F6" strokeWidth={3} fillOpacity={1} fill="url(#colorSent)" />
                <Area type="monotone" dataKey="target" stroke="rgba(255,255,255,0.1)" strokeWidth={2} strokeDasharray="5 5" fill="transparent" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="bg-[#1F2937] border-white/5">
           <CardHeader>
            <CardTitle className="text-lg font-heading font-bold text-white">Reply Rates</CardTitle>
            <CardDescription className="text-gray-500 font-medium">Performance by weekday.</CardDescription>
          </CardHeader>
          <CardContent className="h-[400px] pt-4">
             <ResponsiveContainer width="100%" height="100%">
               <BarChart data={ANALYTICS_DATA}>
                 <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                 <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} />
                 <Tooltip 
                    cursor={{fill: 'rgba(255,255,255,0.05)'}}
                    contentStyle={{ backgroundColor: '#111827', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                 />
                 <Bar dataKey="response" radius={[4, 4, 0, 0]}>
                   {ANALYTICS_DATA.map((entry, index) => (
                     <Cell key={`cell-${index}`} fill={index === 4 ? '#6366F1' : '#3B82F6'} opacity={0.8} />
                   ))}
                 </Bar>
               </BarChart>
             </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
         <Card className="bg-[#1F2937] border-white/5">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
               <div>
                  <CardTitle className="text-white">Top Performing Leads</CardTitle>
                  <CardDescription className="font-medium">Industry distribution of replies.</CardDescription>
               </div>
               <TrendingUp className="text-indigo-400" size={20} />
            </CardHeader>
            <CardContent className="pt-6">
               <div className="space-y-6">
                  {[
                    { industry: 'Fintech', count: 42, color: 'bg-blue-500' },
                    { industry: 'SaaS', count: 38, color: 'bg-indigo-500' },
                    { industry: 'Web3', count: 18, color: 'bg-purple-500' },
                    { industry: 'HealthTech', count: 22, color: 'bg-emerald-500' }
                  ].map(item => (
                    <div key={item.industry} className="space-y-2">
                       <div className="flex justify-between text-xs font-bold uppercase tracking-wider">
                          <span className="text-gray-400">{item.industry}</span>
                          <span className="text-white">{item.count}%</span>
                       </div>
                       <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                          <div className={`h-full ${item.color}`} style={{ width: `${item.count}%` }} />
                       </div>
                    </div>
                  ))}
               </div>
            </CardContent>
         </Card>

         <Card className="bg-gradient-to-br from-blue-600 to-indigo-700 border-0 p-8 flex flex-col justify-center relative overflow-hidden group">
            <div className="absolute -right-8 -bottom-8 w-48 h-48 bg-white/10 blur-3xl rounded-full" />
            <div className="absolute top-8 right-8 text-white/20">
              <Sparkles size={120} />
            </div>
            
            <div className="relative z-10">
               <Badge className="bg-white/20 text-white border-0 py-1 px-3 mb-6 font-bold uppercase tracking-widest text-[10px]">AI Optimization</Badge>
               <h3 className="text-3xl font-heading font-black text-white leading-tight mb-4">
                 Your copy could perform <br /> 15% better.
               </h3>
               <p className="text-blue-100/80 mb-8 max-w-sm font-medium">
                 AI analysis suggests shorter subject lines for your Fintech segment to increase open rates.
               </p>
               <Button className="bg-white text-blue-600 hover:bg-gray-100 font-bold px-8 h-12 shadow-xl">
                 Apply Suggestions
               </Button>
            </div>
         </Card>
      </div>
    </div>
  )
}

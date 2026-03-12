"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { 
  TrendingUp, 
  TrendingDown, 
  FileText, 
  Send, 
  Zap, 
  Mail, 
  Users, 
  Clock,
  ArrowRight,
  Plus,
  MoreVertical,
  Sparkles
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { useAuthStore } from "@/stores/authStore"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Progress } from "@/components/ui/progress"

export default function DashboardPage() {
  const { user, profile } = useAuthStore()
  const displayName = profile?.full_name || user?.email || 'there'
  const leadsUsed = profile?.leads_used ?? 0
  const leadsLimit = profile?.leads_limit ?? 5
  const supabase = createClient()
  const router = useRouter()
  const [campaigns, setCampaigns] = React.useState<any[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    const fetchCampaigns = async () => {
      if (!user) return
      const { data } = await supabase
        .from("campaigns")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(5)
      
      if (data) setCampaigns(data)
      setLoading(false)
    }
    fetchCampaigns()
  }, [user, supabase])

  const stats = [
    {
      title: "Emails Generated",
      value: "1,284",
      trend: "+12%",
      trendUp: true,
      icon: Mail,
      color: "text-blue-500"
    },
    {
      title: "Active Campaigns",
      value: "3",
      trend: "2 done",
      trendUp: true,
      icon: Send,
      color: "text-purple-500"
    },
    {
      title: "Leads Used",
      value: "88",
      total: "500",
      icon: Users,
      color: "text-green-500"
    },
    {
      title: "Avg Gen Time",
      value: "42s",
      trend: "-8s",
      trendUp: true,
      icon: Clock,
      color: "text-orange-500"
    }
  ]

  return (
    <div className="space-y-8 pb-12">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-heading font-bold text-white tracking-tight">
            Welcome back, {displayName.split(' ')[0]} 👋
          </h2>
          <p className="text-gray-500 mt-1">Here's what's happening with your cold mail outreach.</p>
        </div>
        <Link href="/campaigns/new">
          <Button className="bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-lg shadow-lg shadow-blue-600/20">
            <Plus className="w-4 h-4 mr-2" />
            New Campaign
          </Button>
        </Link>
      </div>

      {/* STATS ROW */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="bg-[#1F2937] border-white/5 hover:border-white/10 transition-colors">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  {stat.title}
                </CardTitle>
                <stat.icon className={`w-4 h-4 ${stat.color} opacity-80`} />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-heading font-bold text-white">
                  {stat.value}
                  {stat.total && <span className="text-sm text-gray-500 font-medium font-sans"> / {stat.total}</span>}
                </div>
                {stat.trend && (
                  <div className="flex items-center gap-1 mt-1.5">
                    {stat.trendUp ? (
                      <TrendingUp className="w-3.5 h-3.5 text-green-500" />
                    ) : (
                      <TrendingDown className="w-3.5 h-3.5 text-red-500" />
                    )}
                    <span className={`text-xs font-medium ${stat.trendUp ? "text-green-500" : "text-red-500"}`}>
                      {stat.trend}
                    </span>
                    <span className="text-xs text-gray-600">vs last week</span>
                  </div>
                )}
                {stat.total && (
                  <div className="mt-4 space-y-1.5">
                    <Progress value={(parseInt(stat.value) / parseInt(stat.total)) * 100} className="h-1 bg-white/5" />
                    <div className="text-[10px] text-gray-500 flex justify-between uppercase tracking-tighter font-bold">
                      <span>Used</span>
                      <span>{500 - 88} Left</span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* RECENT CAMPAIGNS */}
        <Card className="lg:col-span-2 bg-[#1F2937] border-white/5">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg font-heading font-bold text-white">Recent Campaigns</CardTitle>
            <Link href="/campaigns">
              <Button variant="ghost" size="sm" className="text-blue-400 hover:text-blue-300 hover:bg-blue-400/10">
                View All
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="py-20 flex justify-center">
                <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : campaigns.length === 0 ? (
              <div className="py-20 text-center flex flex-col items-center">
                <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-gray-500 mb-4">
                  <Send size={24} />
                </div>
                <h3 className="text-white font-semibold">No campaigns yet</h3>
                <p className="text-sm text-gray-500 mt-1 max-w-[200px]">Create your first campaign and start generating AI emails.</p>
                <Link href="/campaigns/new" className="mt-6">
                  <Button size="sm" className="bg-white text-black hover:bg-gray-200">
                    Get Started
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="rounded-md border border-white/5 overflow-hidden">
                <Table>
                  <TableHeader className="bg-white/5">
                    <TableRow className="border-white/5 hover:bg-transparent">
                      <TableHead className="text-gray-400">Campaign</TableHead>
                      <TableHead className="text-gray-400">Status</TableHead>
                      <TableHead className="text-gray-400">Date</TableHead>
                      <TableHead className="text-right text-gray-400">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {campaigns.map((c) => (
                      <TableRow key={c.id} className="border-white/5 hover:bg-white/5 transition-colors group">
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-blue-400">
                              <FileText size={16} />
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-white truncate">{c.name}</p>
                              <p className="text-xs text-gray-500">{c.lead_count} leads</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            c.status === 'completed' || c.status === 'done' ? 'bg-green-500/10 text-green-500' :
                            c.status === 'processing' ? 'bg-blue-500/10 text-blue-500' :
                            'bg-yellow-500/10 text-yellow-500'
                          }`}>
                            {c.status}
                          </span>
                        </TableCell>
                        <TableCell className="text-xs text-gray-500">
                          {new Date(c.created_at).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-white">
                                <MoreVertical size={14} />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="bg-[#1F2937] border-white/10 text-gray-300">
                              <DropdownMenuItem onClick={() => router.push(`/campaigns/${c.id}/editor`)}>Open Editor</DropdownMenuItem>
                              <DropdownMenuItem>Duplicate</DropdownMenuItem>
                              <DropdownMenuItem className="text-red-400 focus:text-red-400">Delete</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* USAGE BANNER */}
        <div className="space-y-6">
          <Card className="bg-gradient-to-br from-blue-600 to-indigo-700 border-none text-white relative overflow-hidden group">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(255,255,255,0.2),transparent)] opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <Sparkles className="absolute -right-4 -top-4 w-24 h-24 text-white/10 rotate-12" />
            <CardHeader>
              <CardTitle className="text-lg font-heading font-bold">Scale your outreach?</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-blue-50 leading-relaxed mb-6">
                You've used 17% of your monthly leads. Upgrade to Agency for 2,000+ leads and team seats.
              </p>
              <Link href="/billing">
                <Button className="w-full bg-white text-blue-600 hover:bg-blue-50 font-bold">
                  View Plans
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="bg-[#1F2937] border-white/5">
            <CardHeader>
              <CardTitle className="text-sm font-heading font-bold text-white flex items-center gap-2">
                <Zap size={16} className="text-yellow-400" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="ghost" className="w-full justify-start text-sm text-gray-400 hover:bg-white/5 hover:text-white group">
                <Plus className="w-4 h-4 mr-3 text-gray-500 group-hover:text-blue-400" />
                New custom template
              </Button>
              <Button variant="ghost" className="w-full justify-start text-sm text-gray-400 hover:bg-white/5 hover:text-white group">
                <Users className="w-4 h-4 mr-3 text-gray-500 group-hover:text-blue-400" />
                Invite team member
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}



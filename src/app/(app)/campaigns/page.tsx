"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { 
  FileText, 
  Search, 
  Send, 
  Plus,
  MoreVertical,
  Filter
} from "lucide-react"
import Link from "next/link"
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
import { Input } from "@/components/ui/input"

export default function CampaignsPage() {
  const { user } = useAuthStore()
  const supabase = createClient()
  const [campaigns, setCampaigns] = React.useState<any[]>([])
  const [loading, setLoading] = React.useState(true)
  const [search, setSearch] = React.useState("")

  React.useEffect(() => {
    const fetchCampaigns = async () => {
      if (!user) return
      const { data } = await supabase
        .from("campaigns")
        .select("*")
        .order("created_at", { ascending: false })
      
      if (data) setCampaigns(data)
      setLoading(false)
    }
    fetchCampaigns()
  }, [user, supabase])

  const filteredCampaigns = campaigns.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-heading font-bold text-white tracking-tight">Campaigns</h2>
          <p className="text-gray-500 mt-1">Manage and track your AI outreach campaigns.</p>
        </div>
        <Link href="/campaigns/new">
          <Button className="bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl shadow-lg shadow-blue-600/20 px-6 h-12">
            <Plus className="w-5 h-5 mr-2" />
            Create Campaign
          </Button>
        </Link>
      </div>

      <Card className="bg-[#1F2937] border-white/5">
        <CardHeader className="border-b border-white/5 pb-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="relative w-full md:w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <Input 
                placeholder="Search campaigns..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 h-11 bg-white/5 border-white/5 text-white focus-visible:ring-blue-500/50"
              />
            </div>
            <Button variant="outline" className="h-11 border-white/5 bg-white/5 text-gray-400 hover:text-white gap-2">
              <Filter size={16} />
              Filters
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="py-24 flex flex-col items-center justify-center gap-3">
              <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
              <p className="text-sm text-gray-500 font-medium">Loading campaigns...</p>
            </div>
          ) : filteredCampaigns.length === 0 ? (
            <div className="py-24 text-center flex flex-col items-center">
              <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center text-gray-500 mb-6">
                <Send size={32} />
              </div>
              <h3 className="text-xl font-heading font-bold text-white">No campaigns found</h3>
              <p className="text-gray-500 mt-2 max-w-sm mx-auto">
                {search ? "No results match your search query." : "You haven't created any campaigns yet. Start your first outreach today."}
              </p>
              {!search && (
                <Link href="/campaigns/new" className="mt-8">
                  <Button className="bg-white text-black hover:bg-gray-200 px-8">
                    Get Started
                  </Button>
                </Link>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-white/5">
                  <TableRow className="border-white/5 hover:bg-transparent">
                    <TableHead className="text-gray-400 h-12">Campaign</TableHead>
                    <TableHead className="text-gray-400 h-12">Leads</TableHead>
                    <TableHead className="text-gray-400 h-12">Status</TableHead>
                    <TableHead className="text-gray-400 h-12">Emails Created</TableHead>
                    <TableHead className="text-gray-400 h-12">Created Date</TableHead>
                    <TableHead className="text-right text-gray-400 h-12 px-6">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCampaigns.map((c) => (
                    <TableRow key={c.id} className="border-white/5 hover:bg-white/5 transition-colors group">
                      <TableCell className="py-4">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400 shrink-0">
                            <FileText size={20} />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-white truncate">{c.name}</p>
                            <p className="text-xs text-gray-500 mt-0.5">Campaign #{c.id.substring(0, 8)}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm font-semibold text-gray-300">
                        {c.lead_count}
                      </TableCell>
                      <TableCell>
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          c.status === 'completed' || c.status === 'done' ? 'bg-green-500/10 text-green-500 border border-green-500/20' :
                          c.status === 'processing' ? 'bg-blue-500/10 text-blue-500 border border-blue-500/20' :
                          'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20'
                        }`}>
                          {c.status === 'processing' && (
                            <span className="relative flex h-2 w-2 mr-2">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                            </span>
                          )}
                          {c.status}
                        </span>
                      </TableCell>
                      <TableCell className="text-sm text-gray-400">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white">{c.emails_done || 0}</span>
                          <span className="text-gray-600">/</span>
                          <span>{c.lead_count}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-gray-500">
                        {new Date(c.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                      </TableCell>
                      <TableCell className="text-right px-6">
                        <div className="flex items-center justify-end gap-2">
                          <Link href={`/campaigns/${c.id}/editor`}>
                            <Button variant="ghost" size="sm" className="text-blue-400 hover:text-blue-300 hover:bg-blue-400/10 font-bold">
                              Open Editor
                            </Button>
                          </Link>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-white ring-0 outline-none focus-visible:ring-0">
                                <MoreVertical size={16} />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="bg-[#1F2937] border-white/10 text-gray-300">
                              <DropdownMenuItem className="cursor-pointer focus:bg-white/5 focus:text-white">Duplicate</DropdownMenuItem>
                              <DropdownMenuItem className="cursor-pointer focus:bg-white/5 focus:text-white">Export CSV</DropdownMenuItem>
                              <DropdownMenuItem className="cursor-pointer text-red-400 focus:text-red-400 focus:bg-red-400/5">Delete Campaign</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

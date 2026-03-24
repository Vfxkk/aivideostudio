"use client"

import { useEffect, useState, useCallback } from "react"
import { createBrowserClient } from "@/lib/supabase/client"
import { PlusCircle, Video, Coins, Star, Trash2, Download, Eye, Play, Film, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { toast } from "sonner"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

function timeAgo(dateString: string) {
  const date = new Date(dateString)
  const now = new Date()
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)
  
  if (diffInSeconds < 60) return "just now"
  const diffInMinutes = Math.floor(diffInSeconds / 60)
  if (diffInMinutes < 60) return `${diffInMinutes} minute${diffInMinutes > 1 ? 's' : ''} ago`
  const diffInHours = Math.floor(diffInMinutes / 60)
  if (diffInHours < 24) return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`
  const diffInDays = Math.floor(diffInHours / 24)
  if (diffInDays < 30) return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`
  const diffInMonths = Math.floor(diffInDays / 30)
  return `${diffInMonths} month${diffInMonths > 1 ? 's' : ''} ago`
}

export default function DashboardClient() {
  const [profile, setProfile] = useState<any>(null)
  const [projects, setProjects] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isDeleting, setIsDeleting] = useState(false)
  const supabase = createBrowserClient()
  
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  const [projectToDelete, setProjectToDelete] = useState<string | null>(null)

  const loadData = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      
      const [profileRes, projectsRes] = await Promise.all([
        supabase.from("users").select("*").eq("id", user.id).single(),
        supabase.from("projects").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(10)
      ])
      
      if (profileRes.data) setProfile(profileRes.data)
      if (projectsRes.data) setProjects(projectsRes.data)
      
    } catch (error) {
       console.error(error)
       toast.error("Data load failed")
    } finally {
      setLoading(false)
    }
  }, [supabase])

  useEffect(() => {
    loadData()
  }, [loadData])

  useEffect(() => {
    if (!profile?.id) return
    
    const channel = supabase
      .channel('projects-db-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'projects',
          filter: `user_id=eq.${profile.id}`,
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
             setProjects(prev => [payload.new, ...prev].slice(0, 10))
          } else if (payload.eventType === 'UPDATE') {
             setProjects(prev => {
                const oldProject = prev.find(p => p.id === payload.new.id)
                if (oldProject?.status !== 'completed' && payload.new.status === 'completed') {
                  toast.success(`Video "${payload.new.title}" is ready!`)
                }
                return prev.map(p => p.id === payload.new.id ? payload.new : p)
             })
          } else if (payload.eventType === 'DELETE') {
             setProjects(prev => prev.filter(p => p.id !== payload.old.id))
          }
        }
      )
      .subscribe()
      
    return () => {
      supabase.removeChannel(channel)
    }
  }, [supabase, profile?.id])

  const handleDelete = async () => {
    if (!projectToDelete) return
    setIsDeleting(true)
    const { error } = await supabase.from("projects").delete().eq("id", projectToDelete)
    setIsDeleting(false)
    
    if (error) {
      toast.error("Delete failed")
    } else {
      toast.success("Video deleted")
      // State updates via realtime
    }
    setDeleteConfirmOpen(false)
    setProjectToDelete(null)
  }

  if (loading) {
    return (
      <div className="p-6 md:p-10 space-y-8 animate-pulse font-sans">
        <div className="h-10 w-64 bg-slate-800 rounded-lg"></div>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="h-[120px] bg-slate-800 rounded-2xl"></div>
          <div className="h-[120px] bg-slate-800 rounded-2xl"></div>
          <div className="h-[120px] bg-slate-800 rounded-2xl"></div>
        </div>
        <div className="h-16 bg-slate-800 rounded-2xl mt-12 mb-10"></div>
        <div className="grid md:grid-cols-2 gap-6 mt-8">
          <div className="h-48 bg-slate-800 rounded-2xl"></div>
          <div className="h-48 bg-slate-800 rounded-2xl"></div>
        </div>
      </div>
    )
  }

  const today = new Date().toLocaleDateString("en-IN", { 
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' 
  })
  
  const currentMonth = new Date().getMonth()
  const currentYear = new Date().getFullYear()
  const thisMonthCount = projects.filter(p => {
     const d = new Date(p.created_at)
     return d.getMonth() === currentMonth && d.getFullYear() === currentYear
  }).length
  
  const planLimits: Record<string, number> = { "free": 2, "pro": 20, "business": 1000 }
  const currentPlan = (profile?.plan || "free").toLowerCase()
  const totalCredits = planLimits[currentPlan] || 2
  const creditsRemaining = profile?.credits_remaining || 0
  const creditsUsed = Math.max(0, totalCredits - creditsRemaining)
  const creditProgress = (creditsUsed / totalCredits) * 100

  return (
    <div className="p-6 md:p-10 pb-20 max-w-7xl mx-auto w-full font-sans animate-in fade-in duration-500">
      {/* Top Bar */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
        <div>
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white mb-2">
            Hello, <span className="text-violet-400">{profile?.full_name?.split(' ')[0] || "Friend"}</span>!
          </h1>
          <p className="text-slate-400 text-lg">Welcome back to your AI Video Studio.</p>
        </div>
        <div className="text-sm font-medium text-slate-300 bg-slate-800/80 px-5 py-2.5 rounded-xl border border-slate-700/50 max-w-max shadow-sm">
          {today}
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid md:grid-cols-3 gap-6 mb-12">
        <Card className="bg-slate-900 border-slate-800 rounded-2xl shadow-lg relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none group-hover:opacity-10 transition-opacity">
            <Video className="w-24 h-24" />
          </div>
          <CardContent className="p-6 flex items-start gap-5 relative z-10">
            <div className="bg-violet-600/20 p-3.5 rounded-2xl border border-violet-500/30 text-violet-400 shrink-0">
              <Video className="w-7 h-7" />
            </div>
            <div>
              <p className="text-4xl font-black text-white mb-1">{thisMonthCount}</p>
              <p className="text-sm font-medium text-slate-400">videos created this month</p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800 rounded-2xl shadow-lg relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none group-hover:opacity-10 transition-opacity">
            <Coins className="w-24 h-24" />
          </div>
          <CardContent className="p-6 relative z-10">
            <div className="flex justify-between items-start mb-6">
              <div className="flex gap-4">
                 <div className="bg-emerald-500/10 p-3.5 rounded-2xl border border-emerald-500/20 text-emerald-400 shrink-0 shadow-[inset_0_0_10px_rgba(16,185,129,0.1)]">
                  <Coins className="w-7 h-7" />
                 </div>
                 <div>
                  <p className="text-4xl font-black text-white mb-1">{creditsRemaining}</p>
                  <p className="text-sm font-medium text-slate-400">credits remaining</p>
                 </div>
              </div>
            </div>
             <Progress value={creditProgress} className="h-2.5 bg-slate-800/80 [&>div]:bg-emerald-500 shadow-inner" />
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800 rounded-2xl shadow-lg">
          <CardContent className="p-6 flex items-start gap-4 h-full">
            <div className="bg-amber-500/10 p-3.5 rounded-2xl border border-amber-500/20 text-amber-500 shrink-0 shadow-[inset_0_0_10px_rgba(245,158,11,0.1)]">
              <Star className="w-7 h-7" />
            </div>
            <div className="flex flex-col items-start gap-2 w-full">
              <p className="text-sm font-medium text-slate-400 mb-1">Current Plan</p>
              <div className="flex items-center justify-between w-full">
                <Badge variant="outline" className={`text-base px-4 py-1.5 font-bold uppercase tracking-widest rounded-lg ${
                    currentPlan === 'free' ? 'border-slate-600 text-slate-300 bg-slate-800' :
                    currentPlan === 'pro' ? 'border-violet-500 text-violet-400 bg-violet-600/10' :
                    'border-yellow-500 text-yellow-500 bg-yellow-500/10'
                }`}>
                  {currentPlan}
                </Badge>
              </div>
              {currentPlan === 'free' && (
                 <Link href="/upgrade" className="text-sm font-bold text-violet-400 hover:text-violet-300 mt-2 hover:underline underline-offset-4 flex items-center gap-1 transition-colors">
                   Upgrade Plan <span className="text-lg leading-none">&rarr;</span>
                 </Link>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* New Video Button */}
      <Button render={<Link href="/project/new" />} size="lg" className="w-full h-[72px] bg-violet-600 hover:bg-violet-700 text-white rounded-3xl text-xl font-bold shadow-[0_10px_40px_-10px_rgba(124,58,237,0.5)] transition-all md:hover:-translate-y-1 mb-16 border border-violet-500/50 group">
          <PlusCircle className="mr-3 h-7 w-7 group-hover:rotate-90 transition-transform duration-300" /> Create New AI Video
      </Button>

      {/* Recent Projects */}
      <div id="projects" className="scroll-mt-24">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold flex items-center gap-3 text-white">
            Recent Videos 
            <span className="bg-slate-800 border border-slate-700 text-slate-300 text-sm px-3 py-0.5 rounded-full font-medium">
              {projects.length}
            </span>
          </h2>
        </div>
        
        {projects.length === 0 ? (
          <div className="border-2 border-dashed border-slate-700 rounded-3xl p-12 text-center bg-slate-800/20 flex flex-col items-center max-w-3xl mx-auto">
             <div className="w-24 h-24 bg-slate-900 rounded-full flex items-center justify-center mb-6 border border-slate-800 shadow-inner">
               <Film className="w-10 h-10 text-slate-500" />
             </div>
             <h3 className="text-2xl font-bold text-white mb-3">No videos created yet</h3>
             <p className="text-slate-400 text-lg max-w-md mb-8">Start by creating your first AI video — for free! Just type your script and watch the magic happen.</p>
             <Button render={<Link href="/project/new" />} variant="outline" className="border-violet-500 text-violet-300 hover:bg-violet-600 hover:text-white hover:border-violet-600 rounded-xl px-8 h-12 transition-all">
               Create Your First Video &rarr;
             </Button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-6">
            {projects.map(p => (
              <Card key={p.id} className="bg-slate-900 border-slate-800 rounded-3xl overflow-hidden hover:border-slate-700/80 transition-all shadow-lg hover:shadow-xl group flex flex-col sm:flex-row h-full">
                {/* Thumbnail */}
                <div className="w-full sm:w-48 aspect-video sm:aspect-auto sm:h-full bg-slate-950 flex items-center justify-center shrink-0 relative overflow-hidden border-b sm:border-b-0 sm:border-r border-slate-800">
                  {p.thumbnail_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                     <img src={p.thumbnail_url} alt="thumbnail" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  ) : (
                     <div className="w-full h-full flex flex-col items-center justify-center bg-slate-900 group-hover:bg-slate-800/80 transition-colors">
                       <Film className="w-10 h-10 text-slate-700 mb-2" />
                       <span className="text-xs text-slate-600 font-medium">No Thumbnail</span>
                     </div>
                  )}
                  {p.status === 'completed' && (
                     <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-[2px]">
                       <Link href={`/project/${p.id}`} className="w-14 h-14 rounded-full bg-violet-600/90 text-white flex items-center justify-center shadow-lg hover:bg-violet-600 hover:scale-110 transition-all">
                         <Play className="w-7 h-7 ml-1" />
                       </Link>
                     </div>
                  )}
                </div>
                
                {/* Details */}
                <div className="p-6 flex flex-col flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <h3 className="font-bold text-xl text-slate-100 truncate pr-2 leading-tight" title={p.title}>
                      {p.title}
                    </h3>
                  </div>
                  
                  <div className="flex flex-wrap items-center gap-2 mb-6">
                    {p.status === 'pending' && <Badge className="bg-slate-800 text-slate-300 border-slate-700 font-medium">Pending</Badge>}
                    {p.status === 'processing' && (
                      <Badge className="bg-yellow-500/10 text-yellow-500 border-yellow-500/20 font-semibold px-2.5 py-0.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-yellow-500 mr-1.5 animate-pulse"></span>
                        Processing... {p.progress_percent}%
                      </Badge>
                    )}
                    {p.status === 'completed' && <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 font-semibold px-2.5 py-0.5">Ready</Badge>}
                    {p.status === 'failed' && <Badge variant="destructive" className="bg-red-500/10 text-red-500 border-red-500/20 font-semibold">Failed</Badge>}
                    
                    <span className="text-sm text-slate-500 font-medium ml-1">• {timeAgo(p.created_at)}</span>
                  </div>

                  <div className="mt-auto flex items-center gap-3 pt-5 border-t border-slate-800/60 w-full flex-wrap sm:flex-nowrap">
                    <Button render={<Link href={`/project/${p.id}`} />} size="sm" variant="secondary" className="bg-slate-800 text-slate-200 hover:bg-slate-700 h-9 rounded-lg px-4 truncate min-w-0 shadow-sm border border-slate-700">
                         <Eye className="w-4 h-4 mr-2 shrink-0" /> View
                    </Button>
                    
                    {p.status === 'completed' && p.final_video_url && (
                      <Button render={<a href={p.final_video_url} download target="_blank" rel="noreferrer" />} size="sm" className="bg-violet-600 hover:bg-violet-700 text-white shadow-md h-9 rounded-lg px-4 truncate min-w-0">
                           <Download className="w-4 h-4 mr-2 shrink-0" /> Download
                      </Button>
                    )}
                    
                    <div className="flex-1 min-w-0" />
                    <Button 
                      size="icon" 
                      variant="ghost" 
                      className="text-slate-500 hover:text-red-400 hover:bg-red-500/10 h-9 w-9 shrink-0 rounded-lg transition-colors border border-transparent shadow-sm hover:border-red-500/20"
                      onClick={() => {
                        setProjectToDelete(p.id)
                        setDeleteConfirmOpen(true)
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <DialogContent className="bg-slate-900 border-slate-800 text-white sm:max-w-md rounded-2xl p-6 font-sans">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold mb-2 text-white flex items-center gap-2">
              <Trash2 className="w-6 h-6 text-red-500" /> Delete Video?
            </DialogTitle>
            <DialogDescription className="text-slate-400 text-base leading-relaxed">
              Are you sure you want to delete <span className="text-white font-medium">"{projects.find(p => p.id === projectToDelete)?.title}"</span>? This operation cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-8 flex gap-3 sm:space-x-0 w-full sm:justify-end">
            <Button variant="outline" onClick={() => setDeleteConfirmOpen(false)} className="bg-transparent border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 rounded-xl px-6 h-11" disabled={isDeleting}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete} className="bg-red-600 hover:bg-red-700 rounded-xl px-6 min-w-[140px] h-11 shadow-[0_0_15px_rgba(220,38,38,0.2)]" disabled={isDeleting}>
              {isDeleting ? <Loader2 className="w-5 h-5 animate-spin" /> : "Yes, Delete Video"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

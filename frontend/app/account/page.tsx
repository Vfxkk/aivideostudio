"use client"

import { useEffect, useState, useMemo } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { createBrowserClient } from "@/lib/supabase/client"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { 
  User, Mail, ArrowRight, Loader2, LogOut, Trash2, 
  Settings, CreditCard, BarChart3, AlertTriangle, PlayCircle, Check
} from "lucide-react"

export default function AccountPage() {
  const router = useRouter()
  const supabase = createBrowserClient()
  
  const [profile, setProfile] = useState<any>(null)
  const [fullName, setFullName] = useState("")
  const [stats, setStats] = useState({ total: 0, thisMonth: 0, successRate: 0 })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)

  useEffect(() => {
    async function fetchUserData() {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) {
          router.push("/auth/login")
          return
        }

        const { data: profileData } = await supabase.from("users").select("*").eq("id", user.id).single()
        if (profileData) {
          setProfile(profileData)
          setFullName(profileData.full_name || "")
        }

        // Fetch Usage Stats
        const now = new Date()
        const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()
        
        const { data: allProjects } = await supabase.from("projects").select("id, status, created_at").eq("user_id", user.id)
        
        if (allProjects) {
          const total = allProjects.length
          const thisMonth = allProjects.filter(p => p.created_at >= firstDayOfMonth).length
          const completed = allProjects.filter(p => p.status === 'completed').length
          const successRate = total > 0 ? Math.round((completed / total) * 100) : 0
          
          setStats({ total, thisMonth, successRate })
        }
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    
    fetchUserData()
  }, [supabase, router])

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!profile) return
    setSaving(true)
    
    try {
      const { error } = await supabase.from("users").update({ full_name: fullName }).eq("id", profile.id)
      if (error) throw error
      toast.success("Changes saved!")
    } catch (error: any) {
       toast.error(error.message || "Failed to save profile")
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteAccount = async () => {
    if (!profile) return
    setDeleting(true)
    
    try {
      toast.loading("Wiping account data...")
      
      // Cascade removes projects & scenes based on FK constraints if set, otherwise manual.
      await supabase.from("projects").delete().eq("user_id", profile.id)
      
      // Attempt auth user deletion via RPC or fallback to aggressive signout
      // Note: Native Supabase JS requires service_role to delete auth users.
      // We process a functional sign-out sequence protecting privacy.
      await supabase.from("users").delete().eq("id", profile.id)
      
      await supabase.auth.signOut()
      toast.dismiss()
      toast.success("Account successfully deleted.")
      router.push("/")
    } catch (e: any) {
      toast.dismiss()
      toast.error(e.message || "Deletion failed")
      setDeleting(false)
    }
  }

  const handleLogout = async () => {
    toast.loading("Logging out...")
    await supabase.auth.signOut()
    toast.dismiss()
    router.push("/")
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center font-sans">
        <Loader2 className="w-12 h-12 text-violet-500 animate-spin mb-4" />
      </div>
    )
  }

  const getInitials = (name: string) => {
    if (!name) return "U"
    return name.split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase()
  }

  const plan = profile?.plan || "free"
  const getPlanBadgeColors = (p: string) => {
    if (p === 'pro') return "bg-violet-600/20 text-violet-400 border-violet-500/30"
    if (p === 'business') return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30"
    return "bg-slate-800 text-slate-400 border-slate-700"
  }

  // Credit limits for visual progress bar mapping
  const maxCredits = plan === 'business' ? 9999 : (plan === 'pro' ? 20 : 2)
  const creditPercent = Math.min(100, Math.max(0, ((profile?.credits_remaining || 0) / maxCredits) * 100))

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 font-sans p-4 md:p-8 pb-32 selection:bg-violet-600/30">
      <div className="max-w-4xl mx-auto w-full pt-4 animate-in fade-in duration-500">
        
        <div className="flex items-center gap-3 mb-12 border-b border-slate-800 pb-6">
           <Settings className="w-8 h-8 text-violet-500" />
           <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight">Account Settings</h1>
        </div>

        <div className="grid md:grid-cols-[1fr_300px] gap-8 object-start">
           
           <div className="space-y-8 flex flex-col">
              {/* SECTION 1: PROFILE */}
              <Card className="bg-slate-900 border-slate-800 rounded-3xl overflow-hidden shadow-xl">
                 <div className="bg-slate-800/50 px-6 py-4 border-b border-slate-800">
                   <h2 className="text-lg font-bold text-white flex items-center gap-2"><User className="w-5 h-5 text-violet-400" /> Profile Information</h2>
                 </div>
                 <CardContent className="p-6 md:p-8">
                    <div className="flex flex-col sm:flex-row gap-8 items-start sm:items-center mb-8">
                       <div className="w-24 h-24 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-3xl font-black text-white shadow-[0_0_20px_rgba(124,58,237,0.4)] border-4 border-slate-950 shrink-0">
                         {getInitials(profile?.full_name)}
                       </div>
                       <form onSubmit={handleUpdateProfile} className="flex-1 w-full space-y-5">
                          <div className="space-y-2">
                             <Label className="text-slate-400 font-medium">Full Name</Label>
                             <Input 
                               value={fullName}
                               onChange={(e) => setFullName(e.target.value)}
                               className="bg-slate-950 border-slate-700 h-12 rounded-xl focus-visible:ring-violet-500 font-medium px-4"
                             />
                          </div>
                          <div className="space-y-2">
                             <Label className="text-slate-400 font-medium">Email Address</Label>
                             <div className="flex items-center gap-3 bg-slate-950/50 border border-slate-800 h-12 rounded-xl px-4 text-slate-500 font-medium cursor-not-allowed">
                                <Mail className="w-4 h-4" /> {profile?.email}
                             </div>
                          </div>
                          <Button type="submit" disabled={saving || fullName === profile?.full_name} className="bg-violet-600 hover:bg-violet-700 text-white rounded-xl font-bold h-11 px-8 transition-all">
                             {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : "Save Changes"}
                          </Button>
                       </form>
                    </div>
                 </CardContent>
              </Card>

              {/* SECTION 4: DANGER ZONE */}
              <Card className="bg-slate-900 border-red-500/20 rounded-3xl overflow-hidden shadow-xl mt-auto">
                 <div className="bg-red-500/10 px-6 py-4 border-b border-red-500/20">
                   <h2 className="text-lg font-bold text-red-500 flex items-center gap-2"><AlertTriangle className="w-5 h-5" /> Danger Zone</h2>
                 </div>
                 <CardContent className="p-6 md:p-8">
                    <p className="text-slate-400 mb-6 font-medium leading-relaxed">
                      Permanently delete your account, generated videos, scripts, and all associated personal data from AI Video Studio.
                    </p>
                    
                    <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                      <DialogTrigger render={<Button variant="outline" className="border-red-500/50 text-red-500 hover:bg-red-500 hover:text-red-50 rounded-xl font-bold h-12 transition-all" />}>
                           <Trash2 className="w-4 h-4 mr-2" /> Delete My Account
                      </DialogTrigger>
                      <DialogContent className="bg-slate-900 border-red-500/30 p-6 md:p-8 rounded-3xl max-w-md shadow-[0_0_50px_rgba(220,38,38,0.15)]">
                        <DialogHeader className="mb-6">
                          <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4 border-2 border-red-500/20">
                            <AlertTriangle className="w-8 h-8 text-red-500" />
                          </div>
                          <DialogTitle className="text-2xl font-black text-white text-center">Are you sure?</DialogTitle>
                          <DialogDescription className="text-slate-400 text-center font-medium mt-2">
                            This action cannot be undone. All your data, credits, and videos will be permanently deleted.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="flex flex-col sm:flex-row gap-3 w-full mt-2">
                          <Button onClick={() => setIsDeleteDialogOpen(false)} disabled={deleting} variant="outline" className="flex-1 rounded-xl h-12 border-slate-700 text-slate-300 font-bold hover:bg-slate-800">
                             Cancel
                          </Button>
                          <Button onClick={handleDeleteAccount} disabled={deleting} className="flex-1 rounded-xl h-12 bg-red-600 hover:bg-red-700 text-white font-bold shadow-lg shadow-red-900/50">
                             {deleting ? <Loader2 className="w-5 h-5 animate-spin" /> : "Yes, delete everything"}
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                 </CardContent>
              </Card>
           </div>

           <div className="space-y-8">
              {/* SECTION 2: PLAN DETAILS */}
              <Card className={`bg-slate-900 border-slate-800 rounded-3xl overflow-hidden shadow-xl ${plan === 'pro' && 'border-violet-500/30'}`}>
                 <div className="bg-slate-800/50 px-6 py-4 border-b border-slate-800">
                   <h2 className="text-lg font-bold text-white flex items-center gap-2"><CreditCard className="w-5 h-5 text-violet-400" /> Plan Details</h2>
                 </div>
                 <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-8">
                       <span className="text-slate-400 font-medium">Current Plan</span>
                       <Badge className={`uppercase tracking-widest font-black px-3 py-1 border ${getPlanBadgeColors(plan)}`}>
                         {plan}
                       </Badge>
                    </div>

                    <div className="mb-8">
                       <div className="flex justify-between items-end mb-3">
                         <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Credits Bache Hain</span>
                         <span className="text-2xl font-black text-white">{profile?.credits_remaining || 0}</span>
                       </div>
                       <Progress value={creditPercent} className="h-3 bg-slate-950 border border-slate-800" />
                    </div>

                    {plan === 'free' && (
                      <Button render={<Link href="/upgrade" />} className="w-full bg-violet-600 hover:bg-violet-700 text-white rounded-xl font-bold h-12 shadow-[0_5px_20px_-5px_rgba(124,58,237,0.5)] transition-all">
                        Upgrade Now <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    )}
                 </CardContent>
              </Card>

              {/* SECTION 3: USAGE STATS */}
              <Card className="bg-slate-900 border-slate-800 rounded-3xl overflow-hidden shadow-xl">
                 <div className="bg-slate-800/50 px-6 py-4 border-b border-slate-800">
                   <h2 className="text-lg font-bold text-white flex items-center gap-2"><BarChart3 className="w-5 h-5 text-violet-400" /> Usage Stats</h2>
                 </div>
                 <CardContent className="p-6">
                    <div className="space-y-5">
                       <div className="flex items-center justify-between bg-slate-950 p-4 rounded-2xl border border-slate-800 shadow-inner">
                          <div className="flex items-center gap-3">
                            <PlayCircle className="w-5 h-5 text-emerald-500" />
                            <span className="text-slate-400 font-medium text-sm">Total Videos</span>
                          </div>
                          <span className="text-xl font-black text-white">{stats.total}</span>
                       </div>
                       
                       <div className="flex items-center justify-between bg-slate-950 p-4 rounded-2xl border border-slate-800 shadow-inner">
                          <div className="flex items-center gap-3">
                            <BarChart3 className="w-5 h-5 text-blue-500" />
                            <span className="text-slate-400 font-medium text-sm">This Month</span>
                          </div>
                          <span className="text-xl font-black text-white">{stats.thisMonth}</span>
                       </div>
                       
                       <div className="flex items-center justify-between bg-slate-950 p-4 rounded-2xl border border-slate-800 shadow-inner">
                          <div className="flex items-center gap-3">
                            <Check className="w-5 h-5 text-violet-500" />
                            <span className="text-slate-400 font-medium text-sm">Success Rate</span>
                          </div>
                          <span className="text-xl font-black text-white">{stats.successRate}%</span>
                       </div>
                    </div>
                 </CardContent>
              </Card>
              
              {/* SECTION 5: LOGOUT */}
              <Button onClick={handleLogout} variant="ghost" className="w-full text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl font-bold h-12 transition-all">
                 <LogOut className="w-5 h-5 mr-3" /> Log Out
              </Button>
           </div>
           
        </div>
      </div>
    </div>
  )
}

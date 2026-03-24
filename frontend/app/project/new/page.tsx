"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { createBrowserClient } from "@/lib/supabase/client"
import { toast } from "sonner"
import Link from "next/link"
import { 
  Film, 
  Paintbrush, 
  Camera, 
  Minimize2, 
  ArrowRight, 
  ArrowLeft, 
  Check, 
  Sparkles, 
  AlertCircle,
  Clock,
  Mic,
  Languages,
  Loader2,
  Image as ImageIcon
} from "lucide-react"

export default function NewProjectPage() {
  const router = useRouter()
  const supabase = createBrowserClient()
  
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [profile, setProfile] = useState<any>(null)
  
  // Step 1 Form
  const [title, setTitle] = useState("")
  const [script, setScript] = useState("")
  const [titleError, setTitleError] = useState("")
  const [scriptError, setScriptError] = useState("")
  
  // Step 2 Form
  const [videoStyle, setVideoStyle] = useState("cinematic")
  const [voiceGender, setVoiceGender] = useState("female")
  const [voiceLanguage, setVoiceLanguage] = useState("hi")

  useEffect(() => {
    async function loadUser() {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data } = await supabase.from("users").select("*").eq("id", user.id).single()
        if (data) setProfile(data)
      }
    }
    loadUser()
  }, [supabase])

  // Words metrics
  const wordCount = script.trim() ? script.trim().split(/\s+/).length : 0
  const estimatedMins = Math.max(0.1, wordCount / 150)
  
  const validateStep1 = () => {
    let isValid = true
    setTitleError("")
    setScriptError("")
    
    if (title.trim().length < 3) {
      setTitleError("Please enter a title (at least 3 characters)")
      isValid = false
    }
    
    if (script.length < 100) {
      setScriptError("Script must be at least 100 characters long")
      isValid = false
    }
    
    if (script.length > 5000) {
      setScriptError("Script cannot exceed 5000 characters")
      isValid = false
    }
    
    return isValid
  }

  const handleNextStep = () => {
    if (step === 1) {
      if (validateStep1()) setStep(2)
    } else if (step === 2) {
      setStep(3)
    }
  }

  const handleGenerate = async () => {
    if (!profile || profile.credits_remaining <= 0) {
      toast.error("You have run out of credits")
      return
    }
    
    setLoading(true)
    
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
      
      const { data: { session } } = await supabase.auth.getSession()
      
      // Step 1: Create Project record
      const res = await fetch(`${API_URL}/api/projects`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${session?.access_token}`
        },
        body: JSON.stringify({
          title,
          script,
          video_style: videoStyle,
          voice_gender: voiceGender,
          voice_language: voiceLanguage
        })
      })
      
      if (!res.ok) throw new Error("Failed to create project")
      
      const sessionData = await res.json()
      const project_id = sessionData.project_id
      
      // Step 2: Trigger Generation Task
      const genRes = await fetch(`${API_URL}/api/generate/start`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${session?.access_token}`
        },
        body: JSON.stringify({ project_id })
      })
      
      if (!genRes.ok) throw new Error("Failed to start generation")
      
      toast.success("Video generation has started!")
      router.push(`/project/${project_id}`)
      
    } catch (err: any) {
      console.error(err)
      toast.error("Something went wrong, please try again")
      setLoading(false)
    }
  }

  const steps = [
    { num: 1, title: "Script" },
    { num: 2, title: "Style & Voice" },
    { num: 3, title: "Confirm" }
  ]

  const styles = [
    { id: "cinematic", title: "Cinematic", icon: Film, desc: "Hollywood-like dramatic look", bg: "bg-slate-900", border: 'border-violet-500' },
    { id: "cartoon", title: "Cartoon", icon: Paintbrush, desc: "Bright animated style", bg: "bg-gradient-to-br from-indigo-500/10 to-purple-500/10", border: 'border-violet-500' },
    { id: "realistic", title: "Realistic", icon: ImageIcon, desc: "Realistic photo-like images", bg: "bg-[url('https://api.placeholder.com/800x600/0F172A/10B981')] bg-cover bg-center", border: 'border-violet-500' },
    { id: "minimal", title: "Minimal", icon: Minimize2, desc: "Simple and clean look", bg: "bg-slate-100/10", border: 'border-violet-500' },
  ]

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 font-sans p-4 md:p-8 pb-32 animate-in fade-in duration-500">
       <div className="max-w-4xl mx-auto w-full">
         
         {/* Top Step Progress Bar */}
         <div className="mb-12 pt-6">
            <div className="flex items-center justify-between relative z-10 w-full max-w-2xl mx-auto">
               {steps.map((s) => (
                 <div key={s.num} className="flex flex-col items-center gap-3 relative bg-slate-950 px-2 rounded-xl">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg border-2 transition-all duration-500 ${
                       step === s.num ? "bg-violet-600 border-violet-500 text-white shadow-[0_0_20px_rgba(124,58,237,0.5)]" :
                       step > s.num ? "bg-violet-600/20 border-violet-500 text-violet-400" :
                       "bg-slate-900 border-slate-700 text-slate-500"
                    }`}>
                      {step > s.num ? <Check className="w-6 h-6" /> : s.num}
                    </div>
                    <span className={`text-sm font-semibold transition-colors ${step >= s.num ? "text-violet-300" : "text-slate-600"}`}>
                      {s.title}
                    </span>
                 </div>
               ))}
               <div className="absolute top-6 left-6 right-6 h-1 bg-slate-800 -z-10 rounded-full overflow-hidden">
                 <div 
                   className="h-full bg-violet-600 transition-all duration-500 ease-out"
                   style={{ width: `${((step - 1) / 2) * 100}%` }}
                 />
               </div>
            </div>
         </div>

         {/* Step Content */}
         <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-10 shadow-2xl relative">
           
           {/* STEP 1: Script */}
           {step === 1 && (
             <div className="animate-in slide-in-from-right-8 duration-500">
                <div className="mb-8">
                  <h2 className="text-3xl font-extrabold text-white mb-2">Apni Script Likhiye</h2>
                  <p className="text-slate-400 text-lg">Jo bhi aap video mein bolna chahte hain woh yahan likhiye</p>
                </div>

                <div className="space-y-8">
                  <div className="space-y-3">
                    <Label className="text-base text-slate-300 font-medium">Video Title <span className="text-red-400">*</span></Label>
                    <Input 
                      value={title} 
                      onChange={(e) => setTitle(e.target.value)} 
                      placeholder="Example: What is Artificial Intelligence?" 
                      className={`bg-slate-950 border-slate-700 focus-visible:ring-violet-500 h-14 rounded-xl text-base shadow-inner ${titleError ? 'border-red-500 ring-1 ring-red-500' : ''}`}
                    />
                    {titleError && <p className="text-red-400 text-sm font-medium">{titleError}</p>}
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between items-end">
                      <Label className="text-base text-slate-300 font-medium">Your Script <span className="text-red-400">*</span></Label>
                      <span className={`text-sm font-bold bg-slate-950 px-3 py-1 rounded-lg border border-slate-800 ${script.length > 5000 || (script.length > 0 && script.length < 100) ? 'text-red-400 border-red-500/50' : 'text-slate-400'}`}>
                        {script.length} <span className="text-slate-600 font-normal">/ 5000</span>
                      </span>
                    </div>
                    <Textarea 
                      value={script} 
                      onChange={(e) => setScript(e.target.value)} 
                      placeholder={`Type your entire script here...\n\nExample:\nToday we will talk about artificial intelligence.\nAI is a technology that gives computers the power to think like humans...\nToday AI is present in our lives in some form or another...`}
                      className={`bg-slate-950 border-slate-700 focus-visible:ring-violet-500 min-h-[280px] rounded-2xl text-base leading-relaxed p-5 shadow-inner ${scriptError ? 'border-red-500 ring-1 ring-red-500' : ''}`}
                    />
                    {scriptError && <p className="text-red-400 text-sm font-medium">{scriptError}</p>}
                    
                    <div className="flex items-center gap-3 text-violet-300 bg-violet-900/20 p-4 rounded-xl border border-violet-500/20 w-fit">
                      <Clock className="w-5 h-5 text-violet-400" />
                      <span className="text-sm font-medium">Estimated video length: <strong className="text-white">~{estimatedMins.toFixed(1)} minutes</strong></span>
                    </div>
                  </div>

                  <div className="pt-8 flex justify-end border-t border-slate-800">
                    <Button 
                      onClick={handleNextStep} 
                      size="lg" 
                      className="bg-violet-600 hover:bg-violet-700 h-14 px-8 rounded-xl text-lg font-bold w-full md:w-auto shadow-lg shadow-violet-600/20"
                    >
                      Next Step: Choose Style <ArrowRight className="ml-2 w-5 h-5" />
                    </Button>
                  </div>
                </div>
             </div>
           )}

           {/* STEP 2: Style & Voice */}
           {step === 2 && (
             <div className="animate-in slide-in-from-right-8 duration-500">
                <div className="mb-8">
                  <h2 className="text-3xl font-extrabold text-white mb-2">Video Ka Style Chuniye</h2>
                  <p className="text-slate-400 text-lg">Aapki AI video dikhne mein kaisi honi chahiye?</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-12">
                  {styles.map((s) => (
                    <button 
                      key={s.id} 
                      onClick={() => setVideoStyle(s.id)}
                      className={`text-left p-6 rounded-3xl border-2 transition-all relative overflow-hidden group min-h-[140px] flex items-center justify-between shadow-sm ${
                        videoStyle === s.id 
                          ? `border-violet-500 bg-slate-800/80 shadow-[0_0_20px_rgba(124,58,237,0.15)]` 
                          : "border-slate-800 bg-slate-900/60 hover:border-slate-600"
                      }`}
                    >
                      {/* Background Visual representation */}
                      <div className={`absolute inset-0 z-0 ${s.bg} ${s.id === 'cinematic' && 'bg-[#1a1c29] bg-[url("https://www.transparenttextures.com/patterns/black-felt.png")]'} opacity-20 group-hover:opacity-30 transition-opacity`}></div>
                      
                      <div className="relative z-10 flex flex-col gap-2">
                         <div className={`w-12 h-12 rounded-xl flex items-center justify-center border shadow-inner ${videoStyle === s.id ? "bg-violet-600 text-white border-violet-400" : "bg-slate-800 text-slate-400 border-slate-700"}`}>
                           <s.icon className="w-6 h-6" />
                         </div>
                         <h3 className={`text-xl font-bold mt-2 ${videoStyle === s.id ? "text-white" : "text-slate-300"}`}>{s.title}</h3>
                         <p className="text-slate-400 text-sm font-medium">{s.desc}</p>
                      </div>

                      <div className="relative z-10 shrink-0 self-start">
                        <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-colors ${videoStyle === s.id ? "bg-violet-600 border-violet-500" : "border-slate-700"}`}>
                           {videoStyle === s.id && <Check className="w-5 h-5 text-white" />}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>

                <div className="mb-12 bg-slate-950/50 rounded-3xl border border-slate-800 p-6 md:p-8">
                  <h3 className="text-2xl font-bold text-white mb-6">Voice Settings</h3>
                  <div className="grid md:grid-cols-2 gap-8">
                    
                    <div className="space-y-4 flex flex-col">
                      <Label className="text-slate-400 font-medium flex items-center gap-2"><Languages className="w-5 h-5 text-violet-400" /> Language</Label>
                      <div className="grid grid-cols-2 gap-3 h-full">
                         <button onClick={() => setVoiceLanguage("hi")} className={`flex flex-col items-center justify-center gap-2 py-4 px-4 rounded-2xl border-2 font-bold transition-all ${voiceLanguage === "hi" ? "border-violet-500 bg-violet-600/10 text-violet-300 shadow-inner" : "border-slate-800 bg-slate-900 text-slate-400 hover:bg-slate-800"}`}>
                           <span className="text-2xl bg-slate-800 w-12 h-12 rounded-full flex items-center justify-center border border-slate-700">🇮🇳</span> 
                           Hindi
                         </button>
                         <button onClick={() => setVoiceLanguage("en")} className={`flex flex-col items-center justify-center gap-2 py-4 px-4 rounded-2xl border-2 font-bold transition-all ${voiceLanguage === "en" ? "border-violet-500 bg-violet-600/10 text-violet-300 shadow-inner" : "border-slate-800 bg-slate-900 text-slate-400 hover:bg-slate-800"}`}>
                           <span className="text-2xl bg-slate-800 w-12 h-12 rounded-full flex items-center justify-center border border-slate-700">🇺🇸</span> 
                           English
                         </button>
                      </div>
                    </div>
                    
                    <div className="space-y-4 flex flex-col">
                      <Label className="text-slate-400 font-medium flex items-center gap-2"><Mic className="w-5 h-5 text-violet-400" /> Gender</Label>
                      <div className="grid grid-cols-2 gap-3 h-full">
                         <button onClick={() => setVoiceGender("female")} className={`flex flex-col items-center justify-center gap-2 py-4 px-4 rounded-2xl border-2 font-bold transition-all ${voiceGender === "female" ? "border-violet-500 bg-violet-600/10 text-violet-300 shadow-inner" : "border-slate-800 bg-slate-900 text-slate-400 hover:bg-slate-800"}`}>
                           <div className="bg-slate-800 p-2.5 rounded-full border border-slate-700">
                             <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a4 4 0 0 0-4 4v7a4 4 0 0 0 8 0V6a4 4 0 0 0-4-4Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/><line x1="8" x2="16" y1="22"/></svg>
                           </div>
                           Female Voice
                         </button>
                         <button onClick={() => setVoiceGender("male")} className={`flex flex-col items-center justify-center gap-2 py-4 px-4 rounded-2xl border-2 font-bold transition-all ${voiceGender === "male" ? "border-violet-500 bg-violet-600/10 text-violet-300 shadow-inner" : "border-slate-800 bg-slate-900 text-slate-400 hover:bg-slate-800"}`}>
                           <div className="bg-slate-800 p-2.5 rounded-full border border-slate-700">
                             <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/><line x1="8" x2="16" y1="22"/></svg>
                           </div>
                           Male Voice
                         </button>
                      </div>
                    </div>

                  </div>
                </div>

                <div className="pt-6 flex flex-col md:flex-row items-center justify-between border-t border-slate-800 gap-4">
                    <Button onClick={() => setStep(1)} variant="outline" size="lg" className="w-full md:w-auto text-slate-300 border-slate-700 hover:text-white hover:bg-slate-800 h-14 px-8 rounded-xl font-bold order-2 md:order-1">
                      <ArrowLeft className="mr-2 w-5 h-5" /> Back
                    </Button>
                    <Button onClick={handleNextStep} size="lg" className="w-full md:w-auto bg-violet-600 hover:bg-violet-700 h-14 px-8 rounded-xl text-lg font-bold shadow-lg shadow-violet-600/20 order-1 md:order-2">
                      Next Step: Confirm <ArrowRight className="ml-2 w-5 h-5" />
                    </Button>
                </div>
             </div>
           )}

           {/* STEP 3: Confirm & Generate */}
           {step === 3 && (
             <div className="animate-in slide-in-from-right-8 duration-500">
               <div className="mb-8">
                 <h2 className="text-3xl font-extrabold text-white mb-2">Confirm Video Generation</h2>
                 <p className="text-slate-400 text-lg">Please check everything before starting the generation</p>
               </div>

                <Card className="bg-slate-950 border-slate-800 mb-8 rounded-3xl overflow-hidden shadow-inner">
                  <div className="bg-slate-900 px-8 py-5 border-b border-slate-800 flex items-center justify-between">
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                       <Film className="text-violet-500" /> Your Video Summary
                    </h3>
                  </div>
                  <CardContent className="p-8 space-y-6">
                    <div className="grid grid-cols-[140px_1fr] md:grid-cols-[200px_1fr] gap-4 items-start">
                      <span className="text-slate-500 font-semibold">Video Title</span>
                      <span className="text-white font-bold text-lg">{title}</span>
                    </div>
                    <div className="grid grid-cols-[140px_1fr] md:grid-cols-[200px_1fr] gap-4 items-start">
                      <span className="text-slate-500 font-semibold mt-1">Script Preview</span>
                      <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
                        <span className="text-slate-300 italic leading-relaxed">"{script.substring(0, 150)}{script.length > 150 ? '...' : ''}"</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-[140px_1fr] md:grid-cols-[200px_1fr] gap-4 items-center">
                      <span className="text-slate-500 font-semibold">Style</span>
                      <Badge className="bg-violet-600/20 text-violet-400 border border-violet-500/30 font-black uppercase tracking-widest w-fit px-4 py-1">
                        {videoStyle}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-[140px_1fr] md:grid-cols-[200px_1fr] gap-4 items-center">
                      <span className="text-slate-500 font-semibold">Voice Settings</span>
                      <span className="text-slate-200 capitalize font-bold flex items-center gap-2">
                         <Languages className="w-4 h-4 text-violet-400" /> {voiceLanguage === 'hi' ? 'Hindi' : 'English'} 
                         <span className="text-slate-700 mx-1">|</span> 
                         <Mic className="w-4 h-4 text-violet-400" /> {voiceGender}
                      </span>
                    </div>
                    <div className="grid grid-cols-[140px_1fr] md:grid-cols-[200px_1fr] gap-4 items-center">
                      <span className="text-slate-500 font-semibold">Estimated Length</span>
                      <span className="text-amber-400 font-bold font-mono bg-amber-500/10 px-4 py-1.5 rounded-lg border border-amber-500/20 w-fit flex items-center gap-2">
                        <Clock className="w-4 h-4" /> ~{estimatedMins.toFixed(1)} mins
                      </span>
                    </div>
                  </CardContent>
                </Card>

                {profile && profile.credits_remaining > 0 ? (
                  <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-6 flex items-start gap-4 mb-10 shadow-inner">
                    <Check className="w-8 h-8 text-emerald-500 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-emerald-400 font-bold text-lg mb-1">Credits Check Successful</h4>
                      <p className="text-emerald-500/80 text-base">This video will use <strong className="text-emerald-400">1 credit</strong>. You currently have <strong className="text-emerald-400">{profile.credits_remaining} credits</strong> remaining.</p>
                    </div>
                  </div>
                ) : (
                  <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-6 flex flex-col sm:flex-row items-start gap-4 mb-10 shadow-inner">
                    <AlertCircle className="w-8 h-8 text-red-500 shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <h4 className="text-red-400 font-bold text-lg mb-1">Out of Credits</h4>
                      <p className="text-red-500/80 text-base mb-4">You don't have enough credits in your account to create a video.</p>
                      <Button render={<Link href="/upgrade" />} variant="default" size="sm" className="bg-red-600 hover:bg-red-700 text-white font-bold h-10 w-full sm:w-auto">
                        Upgrade now and create more videos
                      </Button>
                    </div>
                  </div>
                )}

                <div className="pt-8 flex flex-col md:flex-row items-center justify-between border-t border-slate-800 gap-4">
                    <Button disabled={loading} onClick={() => setStep(2)} variant="outline" size="lg" className="w-full md:w-auto text-slate-300 border-slate-700 hover:text-white hover:bg-slate-800 h-16 px-8 rounded-2xl font-bold order-2 md:order-1 transition-all">
                      <ArrowLeft className="mr-2 w-5 h-5" /> Back to Edit
                    </Button>
                    <Button 
                      disabled={!profile || profile.credits_remaining <= 0 || loading} 
                      onClick={handleGenerate} 
                      size="lg" 
                      className="w-full md:w-auto bg-violet-600 hover:bg-violet-700 h-16 px-12 rounded-2xl text-xl font-black shadow-[0_0_40px_rgba(124,58,237,0.5)] hover:shadow-[0_0_50px_rgba(124,58,237,0.7)] hover:-translate-y-1 transition-all order-1 md:order-2 border border-violet-500/50"
                    >
                      {loading ? <Loader2 className="w-8 h-8 animate-spin" /> : <><Sparkles className="mr-3 w-7 h-7 text-amber-300" /> Generate AI Video!</>}
                    </Button>
                </div>
             </div>
           )}

         </div>
       </div>
    </div>
  )
}

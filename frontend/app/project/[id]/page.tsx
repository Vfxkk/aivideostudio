"use client"

import { useEffect, useState, useMemo } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { createBrowserClient } from "@/lib/supabase/client"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogHeader } from "@/components/ui/dialog"
import { 
  ArrowLeft, Check, X, Download, Link as LinkIcon, 
  PlusCircle, RefreshCw, Loader2, PlayCircle, AlertTriangle
} from "lucide-react"

export default function ProjectStatusPage() {
  const params = useParams()
  const router = useRouter()
  const projectId = params.id as string
  const supabase = createBrowserClient()
  
  const [project, setProject] = useState<any>(null)
  const [scenes, setScenes] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  
  // Try again state
  const [retrying, setRetrying] = useState(false)
  
  // Image modal state
  const [selectedImage, setSelectedImage] = useState<string | null>(null)

  // Fetch Logic
  const fetchProjectData = async () => {
    try {
      const { data: p } = await supabase.from("projects").select("*").eq("id", projectId).single()
      if (p) setProject(p)
      
      const { data: s } = await supabase.from("scenes").select("*").eq("project_id", projectId).order("scene_number")
      if (s) setScenes(s)
    } catch (e) {
      console.error(e)
    } finally {
      if (loading) setLoading(false)
    }
  }

  useEffect(() => {
    fetchProjectData()
    
    // Polling fallback
    const interval = setInterval(() => {
      // only poll if processing or pending
      setProject((curr: any) => {
        if (curr && (curr.status === 'processing' || curr.status === 'pending')) {
          fetchProjectData()
        }
        return curr
      })
    }, 3000)
    
    // Realtime subscription setup
    const channel = supabase
      .channel('project-updates-channel')
      .on('postgres_changes', 
        { event: 'UPDATE', schema: 'public', table: 'projects', filter: `id=eq.${projectId}` },
        (payload) => { 
           setProject(payload.new) 
        }
      )
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'scenes', filter: `project_id=eq.${projectId}` },
        () => {
           // Refetch scenes if any are generated
           supabase.from("scenes").select("*").eq("project_id", projectId).order("scene_number").then((res) => {
             if (res.data) setScenes(res.data)
           })
        }
      )
      .subscribe()
      
    return () => {
      clearInterval(interval)
      supabase.removeChannel(channel)
    }
  }, [projectId, supabase])

  const handleRetry = async () => {
    setRetrying(true)
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
      const { data: { session } } = await supabase.auth.getSession()
      
      const res = await fetch(`${API_URL}/api/generate/start`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${session?.access_token}`
        },
        body: JSON.stringify({ project_id: projectId })
      })
      
      if (!res.ok) {
        const errorData = await res.json()
        throw new Error(errorData.detail || "Retry failed")
      }
      
      toast.success("Generation has restarted!")
      fetchProjectData()
    } catch (e: any) {
      toast.error(e.message || "Retry failed")
    } finally {
      setRetrying(false)
    }
  }

  const handleCopyLink = () => {
    if (project?.final_video_url) {
      navigator.clipboard.writeText(project.final_video_url)
      toast.success("Link copied!")
    }
  }

  // Determine active steps for progress
  const activeSteps = useMemo(() => {
    const pct = project?.progress_percent || 0
    return {
      script: pct >= 20,
      images: pct >= 55,
      voice: pct >= 70,
      video: pct >= 85,
      editing: pct === 100
    }
  }, [project?.progress_percent])

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center font-sans">
        <Loader2 className="w-12 h-12 text-violet-500 animate-spin mb-4" />
        <p className="text-slate-400 font-medium">Loading project details...</p>
      </div>
    )
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center font-sans p-6">
        <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl text-center max-w-md w-full shadow-2xl">
          <AlertTriangle className="w-16 h-16 text-amber-500 mx-auto mb-6" />
          <h2 className="text-2xl font-bold text-white mb-3">Project Not Found</h2>
          <p className="text-slate-400 mb-8 leading-relaxed">It seems this video has been deleted or you entered the wrong URL.</p>
          <Button render={<Link href="/dashboard" />} className="w-full bg-violet-600 hover:bg-violet-700 h-12 rounded-xl font-bold text-lg">
            Back to Dashboard
          </Button>
        </div>
      </div>
    )
  }

  const status = project.status

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 font-sans p-4 md:p-8 pb-32">
      <div className="max-w-4xl mx-auto w-full pt-4">
        
        {/* STATE 1: PROCESSING */}
        {(status === 'processing' || status === 'pending') && (
          <div className="animate-in fade-in duration-700 flex flex-col items-center relative z-10">
            <div className="w-full mb-10 pl-2">
              <Link href="/dashboard" className="inline-flex items-center text-slate-400 hover:text-white transition-colors font-semibold">
                <ArrowLeft className="w-5 h-5 mr-3" /> Back to Dashboard
              </Link>
            </div>

            <div className="w-full max-w-2xl bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-3xl p-8 md:p-14 shadow-2xl flex flex-col items-center relative overflow-hidden">
              <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-violet-500 to-transparent"></div>
              
              <div className="relative mb-12 mt-6">
                <div className="absolute inset-0 bg-violet-600/30 rounded-full blur-[40px] animate-pulse"></div>
                <div className="w-40 h-40 border-[6px] border-slate-800 border-t-violet-500 rounded-full animate-spin shadow-[0_0_15px_rgba(124,58,237,0.5)]"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <PlayCircle className="w-12 h-12 text-violet-400 opacity-90 drop-shadow-[0_0_10px_rgba(124,58,237,0.8)]" />
                </div>
              </div>

              <h2 className="text-3xl font-extrabold text-white mb-3 text-center tracking-tight">Creating Video</h2>
              <p className="text-violet-300 font-bold text-xl mb-12 text-center animate-pulse">
                {project.current_step || "Starting pipeline..."}
              </p>

              <div className="w-full mb-14">
                <div className="flex justify-between items-end mb-4">
                  <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">Progress</span>
                  <span className="text-3xl font-black text-white">{project.progress_percent}%</span>
                </div>
                <div className="h-4 w-full bg-slate-950 rounded-full overflow-hidden shadow-inner border border-slate-800">
                  <div 
                    className="h-full bg-gradient-to-r from-indigo-500 via-violet-500 to-purple-400 rounded-full transition-all duration-1000 ease-out relative"
                    style={{ width: `${project.progress_percent}%` }}
                  >
                     <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/diagonal-stripes.png')] opacity-30"></div>
                  </div>
                </div>
              </div>

              {/* Steps Indicator */}
              <div className="w-full grid grid-cols-5 gap-2 mb-12">
                <StepItem label="Script" active={activeSteps.script} current={project.progress_percent > 0 && project.progress_percent < 20} />
                <StepItem label="Images" active={activeSteps.images} current={project.progress_percent >= 20 && project.progress_percent < 55} />
                <StepItem label="Voice" active={activeSteps.voice} current={project.progress_percent >= 55 && project.progress_percent < 70} />
                <StepItem label="Video" active={activeSteps.video} current={project.progress_percent >= 70 && project.progress_percent < 85} />
                <StepItem label="Editing" active={activeSteps.editing} current={project.progress_percent >= 85 && project.progress_percent < 100} />
              </div>

              <div className="bg-slate-950/80 border border-slate-800/80 w-full p-6 rounded-2xl flex items-start gap-5 shadow-inner">
                 <div className="bg-blue-500/10 p-3 rounded-xl text-blue-400 shrink-0 border border-blue-500/20">
                   <AlertTriangle className="w-6 h-6" />
                 </div>
                 <div>
                   <h4 className="text-slate-200 font-bold text-lg mb-1">This process may take 5-10 minutes</h4>
                   <p className="text-slate-400 text-sm leading-relaxed">Don't close the page — you can do other work in the meantime. The page will update automatically when the video is ready.</p>
                 </div>
              </div>
              
              <div className="mt-8 pt-6 border-t border-slate-800/60 w-full text-center">
                 <p className="text-slate-500 font-medium">Project Title: <span className="text-slate-200 font-bold px-2">"{project.title}"</span></p>
              </div>
            </div>
          </div>
        )}

        {/* STATE 2: COMPLETED */}
        {status === 'completed' && (
          <div className="animate-in zoom-in-[0.98] duration-700 flex flex-col items-center">
            <div className="w-full mb-8">
              <Link href="/dashboard" className="inline-flex items-center text-slate-400 hover:text-white transition-colors font-bold">
                <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
              </Link>
            </div>

            <div className="text-center mb-10 w-full">
              <div className="w-24 h-24 bg-emerald-500/10 border-[3px] border-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_0_40px_rgba(16,185,129,0.2)] animate-in zoom-in spin-in-12 duration-700 delay-150">
                <Check className="w-12 h-12 text-emerald-400" />
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-emerald-400 mb-4 tracking-tight drop-shadow-[0_0_15px_rgba(16,185,129,0.3)]">Your Video is Ready!</h1>
              <p className="text-xl text-slate-300 font-semibold px-4">"{project.title}"</p>
            </div>

            {/* Video Player */}
            <div className="w-full max-w-[800px] mb-12 mx-auto rounded-3xl overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.5)] border-4 border-slate-800 bg-slate-950/80 relative aspect-video">
               <video 
                  controls 
                  controlsList="nodownload" 
                  poster={project.thumbnail_url || (scenes.length > 0 ? scenes[0].image_url : undefined)}
                  className="w-full h-full object-contain"
               >
                 <source src={project.final_video_url} type="video/mp4" />
                 Your browser does not support the video tag.
               </video>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col md:flex-row items-center justify-center gap-5 w-full mb-20 max-w-[800px] mx-auto">
               <Button render={<a href={project.final_video_url} download={`${project.title}.mp4`} target="_blank" rel="noreferrer" />} size="lg" className="w-full md:w-auto h-16 px-10 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-lg shadow-[0_10px_30px_-10px_rgba(16,185,129,0.5)] transition-all hover:-translate-y-1">
                    <Download className="w-6 h-6 mr-3" /> Download MP4
               </Button>
               
               <Button onClick={handleCopyLink} size="lg" className="w-full md:w-auto h-16 px-8 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-lg shadow-[0_10px_30px_-10px_rgba(37,99,235,0.5)] transition-all hover:-translate-y-1">
                 <LinkIcon className="w-6 h-6 mr-3" /> Copy Link
               </Button>
               
               <Button render={<Link href="/project/new" />} variant="outline" size="lg" className="w-full md:w-auto h-16 px-8 rounded-2xl border-violet-500/50 text-violet-400 hover:bg-violet-600 hover:text-white font-bold text-lg transition-all hover:-translate-y-1 shadow-[0_10px_30px_-10px_rgba(124,58,237,0.2)]">
                    <PlusCircle className="w-6 h-6 mr-3" /> New Video
               </Button>
            </div>

            {/* Scene Gallery */}
            {scenes.length > 0 && (
              <div className="w-full max-w-[1000px] mx-auto bg-slate-900/40 p-6 sm:p-8 rounded-3xl border border-slate-800/80 backdrop-blur-md">
                <h3 className="text-2xl font-bold text-white mb-8 border-b border-slate-800/80 pb-4">Video Scenes</h3>
                <div className="flex overflow-x-auto gap-5 pb-6 snap-x hidden-scrollbar">
                  {scenes.map((scene) => (
                    <div 
                      key={scene.id} 
                      className="shrink-0 w-[280px] md:w-[320px] group cursor-pointer snap-start"
                      onClick={() => scene.image_url && setSelectedImage(scene.image_url)}
                    >
                      <div className="aspect-video bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 group-hover:border-violet-500 transition-all mb-4 relative shadow-md">
                        {scene.image_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={scene.image_url} alt={`Scene ${scene.scene_number}`} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ease-out" />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center text-slate-800">
                             <AlertTriangle className="w-8 h-8 mb-2" />
                             <span className="text-sm font-medium">No Image</span>
                          </div>
                        )}
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                          <PlusCircle className="text-white opacity-0 group-hover:opacity-100 transition-opacity w-10 h-10 drop-shadow-lg" />
                        </div>
                      </div>
                      <p className="text-slate-400 font-bold text-center bg-slate-900 border border-slate-800 rounded-lg py-2 w-max mx-auto px-6">
                        Scene {scene.scene_number}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* STATE 3: FAILED */}
        {status === 'failed' && (
          <div className="animate-in fade-in duration-500 flex flex-col items-center">
            <div className="w-full mb-12 pl-2">
              <Link href="/dashboard" className="inline-flex items-center text-slate-400 hover:text-white transition-colors font-bold">
                <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
              </Link>
            </div>

            <div className="w-full max-w-xl bg-slate-900 border border-red-500/30 rounded-[2rem] p-8 md:p-14 shadow-[0_0_50px_rgba(220,38,38,0.1)] text-center relative overflow-hidden">
              <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-transparent via-red-500 to-transparent"></div>
              
              <div className="w-28 h-28 bg-red-500/10 border-[4px] border-red-500/50 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner animate-in zoom-in duration-500">
                 <X className="w-14 h-14 text-red-500" />
              </div>
              
              <h2 className="text-4xl font-black text-white mb-3 tracking-tight">Something Went Wrong</h2>
              <p className="text-slate-400 text-lg mb-10 font-medium">An unexpected error occurred while generating the video.</p>
              
              {project.error_message && (
                <div className="bg-black/50 border border-slate-800 rounded-2xl p-5 mb-10 text-left overflow-hidden shadow-inner">
                  <p className="text-xs text-red-500/80 mb-2 font-bold uppercase tracking-widest flex items-center gap-2"><AlertTriangle className="w-4 h-4" /> Error Details</p>
                  <p className="text-red-400 text-sm font-mono break-words leading-relaxed">{project.error_message}</p>
                </div>
              )}
              
              <div className="flex flex-col gap-4 w-full">
                <Button disabled={retrying} onClick={handleRetry} size="lg" className="w-full h-16 bg-red-600 hover:bg-red-700 text-white font-black rounded-2xl shadow-[0_10px_20px_-10px_rgba(220,38,38,0.5)] text-lg">
                  {retrying ? <Loader2 className="w-6 h-6 animate-spin margin-auto" /> : <><RefreshCw className="w-6 h-6 mr-3" /> Try Again</>}
                </Button>
                <Button render={<Link href="/project/new" />} variant="outline" size="lg" className="w-full h-16 border-slate-700 text-white hover:bg-slate-800 rounded-2xl font-bold text-lg">
                  Create New Project
                </Button>
                <Button render={<Link href="/dashboard" />} variant="ghost" size="lg" className="w-full h-14 text-slate-500 hover:text-slate-300 rounded-2xl mt-2 font-semibold">
                  Back to Dashboard
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Image Modal for Gallery */}
        <Dialog open={!!selectedImage} onOpenChange={(open) => !open && setSelectedImage(null)}>
          <DialogContent className="bg-slate-950/80 backdrop-blur-xl border-slate-800 shadow-2xl max-w-6xl w-[95vw] h-[90vh] flex flex-col p-4 md:p-6 rounded-3xl">
             <DialogHeader className="hidden">
               <DialogTitle>View Scene</DialogTitle>
               <DialogDescription>Full resolution scene image</DialogDescription>
             </DialogHeader>
             <div className="w-full justify-end flex mb-2">
                 <button onClick={() => setSelectedImage(null)} className="bg-slate-800 text-white p-2 rounded-full hover:bg-slate-700 transition">
                    <X className="w-6 h-6" />
                 </button>
             </div>
             <div className="flex-1 w-full h-full relative flex items-center justify-center bg-black/50 rounded-2xl overflow-hidden border border-slate-800">
               {selectedImage && (
                 // eslint-disable-next-line @next/next/no-img-element
                 <img src={selectedImage} alt="Full size" className="max-w-full max-h-full object-contain" />
               )}
             </div>
          </DialogContent>
        </Dialog>

      </div>
    </div>
  )
}

function StepItem({ label, active, current }: { label: string, active: boolean, current: boolean }) {
  return (
    <div className="flex flex-col items-center gap-3">
      <div className={`w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center transition-all duration-700 ${
        active ? "bg-emerald-500 text-white shadow-[0_0_20px_rgba(16,185,129,0.5)]" :
        current ? "bg-slate-900 border-[3px] border-violet-500 text-violet-400 shadow-[0_0_15px_rgba(124,58,237,0.3)]" :
        "bg-slate-900 border-2 border-slate-800 text-slate-600"
      }`}>
        {active ? <Check className="w-6 h-6" /> : 
         current ? <Loader2 className="w-5 h-5 animate-spin" /> : 
         <div className="w-3 h-3 rounded-full bg-slate-700"></div>}
      </div>
      <span className={`text-xs md:text-sm font-bold transition-colors duration-500 ${
        active ? "text-emerald-400" :
        current ? "text-violet-300" :
        "text-slate-600"
      }`}>
        {label}
      </span>
    </div>
  )
}

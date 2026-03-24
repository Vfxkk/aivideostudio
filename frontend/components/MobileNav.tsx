"use client"
import { Menu, Camera } from "lucide-react"
import { useState } from "react"
import { Sidebar } from "./Sidebar"

export function MobileNav({ user }: { user: any }) {
  const [open, setOpen] = useState(false)
  
  return (
    <>
      <div className="md:hidden flex items-center justify-between p-4 border-b border-slate-800 bg-slate-900 sticky top-0 z-30 font-sans">
        <div className="flex items-center gap-2">
          <div className="bg-violet-600 p-1.5 rounded-lg">
            <Camera className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-lg text-white">AI Video Studio</span>
        </div>
        <button onClick={() => setOpen(true)} className="text-slate-400 hover:text-white transition-colors p-1">
          <Menu className="w-6 h-6" />
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex md:hidden font-sans">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="w-[260px] bg-slate-900 relative shadow-2xl flex border-r border-slate-800 animate-in slide-in-from-left-8 duration-300">
            <Sidebar user={user} onClose={() => setOpen(false)} isMobile />
          </div>
        </div>
      )}
    </>
  )
}

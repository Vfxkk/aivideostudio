"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { LayoutGrid, PlusCircle, Video, Star, UserCircle, LogOut, Camera, X } from "lucide-react"
import { createBrowserClient } from "@/lib/supabase"

export function Sidebar({ user, onClose, isMobile }: { user: any, onClose?: () => void, isMobile?: boolean }) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createBrowserClient()

  const links = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutGrid },
    { name: "Nayi Video Banao", href: "/project/new", icon: PlusCircle },
    { name: "Meri Videos", href: "/dashboard#projects", icon: Video },
    { name: "Upgrade Karo", href: "/upgrade", icon: Star },
    { name: "Account", href: "/account", icon: UserCircle },
  ]

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push("/auth/login")
  }

  return (
    <aside className="w-full h-full bg-slate-900 flex flex-col font-sans">
      {/* Top Section */}
      <div className="p-6 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2" onClick={onClose}>
          <div className="bg-violet-600 p-1.5 rounded-lg shadow-[0_0_15px_rgba(124,58,237,0.4)]">
            <Camera className="w-5 h-5 text-white" />
          </div>
          <span className="text-lg font-bold text-white tracking-tight">AI Video Studio</span>
        </Link>
        {isMobile && (
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        )}
      </div>
      
      <div className="h-px bg-slate-800/80 w-full mb-6 relative">
         <div className="absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-slate-600/50 to-transparent"></div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 space-y-1.5 overflow-y-auto pb-4">
        {links.map((link) => {
          const isActive = pathname === link.href || (link.href !== "/dashboard" && pathname.startsWith(link.href))
          return (
            <Link 
              key={link.name} 
              href={link.href}
              onClick={onClose}
              className={`flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-all ${
                isActive 
                  ? "bg-violet-600/15 text-violet-400 shadow-[inset_0_1px_rgba(255,255,255,0.05)] border border-violet-500/20" 
                  : "text-slate-400 hover:bg-slate-800 hover:text-slate-200 border border-transparent"
              }`}
            >
              <link.icon className={`w-5 h-5 ${isActive ? "text-violet-400" : "text-slate-500"}`} />
              {link.name}
            </Link>
          )
        })}
      </nav>

      {/* Bottom Section */}
      <div className="p-4 mt-auto">
        <div className="bg-slate-800/40 border border-slate-700/50 rounded-2xl p-4 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-violet-600/20 flex items-center justify-center text-violet-400 font-bold shrink-0 shadow-inner overflow-hidden border border-violet-500/30">
              {user?.avatar_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={user.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                user?.full_name?.charAt(0)?.toUpperCase() || user?.email?.charAt(0)?.toUpperCase() || "U"
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-200 truncate">{user?.full_name || "User"}</p>
              <p className="text-xs text-slate-500 truncate">{user?.email}</p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-sm font-medium text-slate-400 bg-slate-900/50 hover:text-red-400 hover:bg-red-500/10 transition-colors border border-transparent hover:border-red-500/20"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </div>
    </aside>
  )
}

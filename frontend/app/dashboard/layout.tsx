import { Sidebar } from "@/components/Sidebar"
import { getUserProfile } from "@/lib/auth"
import { redirect } from "next/navigation"
import { MobileNav } from "@/components/MobileNav"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const profile = await getUserProfile()
  
  // Provide extra layer of protection (Middleware handles primary guard)
  if (!profile) {
    redirect("/auth/login")
  }

  return (
    <div className="flex h-[100dvh] bg-slate-950 text-slate-50 font-sans overflow-hidden">
      {/* Desktop Sidebar Fixed Left */}
      <div className="hidden md:flex w-[260px] shrink-0 border-r border-slate-800 bg-slate-900 shadow-xl z-20">
        <Sidebar user={profile} />
      </div>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto w-full relative flex flex-col bg-slate-950">
        <MobileNav user={profile} />
        <div className="flex-1 flex flex-col">
          {children}
        </div>
      </main>
    </div>
  )
}

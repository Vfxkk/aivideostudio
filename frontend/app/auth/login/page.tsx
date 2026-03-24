"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Camera, Mail, Eye, EyeOff, Loader2 } from "lucide-react"
import { createBrowserClient } from "@/lib/supabase/client"
import { toast } from "sonner"

export default function LoginPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [formData, setFormData] = useState({ email: "", password: "" })
  const [errorMsg, setErrorMsg] = useState("")
  
  const supabase = createBrowserClient()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setErrorMsg("")
    
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: formData.email,
        password: formData.password,
      })
      
      if (error) {
        throw error
      }
      
      if (data.user) {
        toast.success("Welcome back!")
        router.push("/dashboard")
      }
    } catch (error: any) {
      setErrorMsg(error.message || "Invalid login credentials")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 text-slate-50 font-sans selection:bg-violet-600/30">
      <div className="w-full max-w-md animate-in fade-in zoom-in-95 duration-500">
        <div className="flex justify-center mb-10">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="bg-violet-600 p-2.5 rounded-xl shadow-[0_0_20px_rgba(124,58,237,0.3)] group-hover:shadow-[0_0_30px_rgba(124,58,237,0.5)] transition-all">
              <Camera className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold tracking-tight">AI Video Studio</span>
          </Link>
        </div>
        
        <div className="bg-slate-800/80 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-8 sm:p-10 shadow-2xl">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-3 text-white">Welcome Back</h1>
            <p className="text-slate-400 font-medium">Log in to your account</p>
          </div>
          
          {errorMsg && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-500 px-4 py-3 rounded-xl text-sm mb-6 text-center font-medium animate-in slide-in-from-top-2">
              {errorMsg}
            </div>
          )}
          
          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-slate-300 font-medium">Email Address</Label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 h-[18px] w-[18px] text-slate-500" />
                <Input 
                  id="email" 
                  type="email" 
                  placeholder="rahul@example.com" 
                  required
                  className="pl-11 bg-slate-900/50 border-slate-700 h-12 focus-visible:ring-violet-500 text-slate-50 rounded-xl"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-slate-300 font-medium">Password</Label>
                <Link href="#" className="text-sm font-medium text-violet-400 hover:text-violet-300">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Input 
                  id="password" 
                  type={showPassword ? "text" : "password"} 
                  placeholder="••••••••" 
                  required
                  className="bg-slate-900/50 border-slate-700 h-12 pl-4 focus-visible:ring-violet-500 text-slate-50 pr-12 rounded-xl"
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3.5 text-slate-500 hover:text-slate-300 transition-colors"
                >
                  {showPassword ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
                </button>
              </div>
            </div>
            
            <Button 
              type="submit" 
              disabled={loading}
              className="w-full h-12 rounded-xl bg-violet-600 hover:bg-violet-700 text-white mt-8 text-base font-semibold shadow-[0_0_20px_rgba(124,58,237,0.3)] transition-all"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Log In"}
            </Button>
          </form>
          
          
          <p className="text-center text-sm text-slate-400 mt-8 font-medium">
            Don't have an account?{' '}
            <Link href="/auth/signup" className="text-violet-400 hover:text-violet-300 hover:underline">
              Create one for free &rarr;
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

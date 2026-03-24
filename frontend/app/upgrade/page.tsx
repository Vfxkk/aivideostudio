"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { createBrowserClient } from "@/lib/supabase/client"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Check, X, ArrowLeft, Loader2, Sparkles, Diamond, Crown } from "lucide-react"
import Link from "next/link"
import { toast } from "sonner"

function PricingFeature({ text, included }: { text: string, included: boolean }) {
  return (
    <li className="flex items-center gap-3">
      {included ? (
        <Check className="w-5 h-5 text-emerald-500 shrink-0 drop-shadow-[0_0_8px_rgba(16,185,129,0.3)]" />
      ) : (
        <X className="w-5 h-5 text-slate-600 shrink-0" />
      )}
      <span className={`font-medium ${included ? "text-slate-300" : "text-slate-500 line-through decoration-slate-600"}`}>
        {text}
      </span>
    </li>
  )
}

export default function UpgradePage() {
  const router = useRouter()
  const supabase = createBrowserClient()
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [processingPlan, setProcessingPlan] = useState<string | null>(null)

  useEffect(() => {
    async function loadUser() {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data } = await supabase.from("users").select("*").eq("id", user.id).single()
        if (data) setProfile(data)
      }
      setLoading(false)
    }
    loadUser()

    // Dynamically load Razorpay script globally
    const script = document.createElement("script")
    script.src = "https://checkout.razorpay.com/v1/checkout.js"
    script.async = true
    document.body.appendChild(script)

    return () => {
      if (document.body.contains(script)) {
        document.body.removeChild(script)
      }
    }
  }, [supabase])

  const handleUpgrade = async (plan: string, amount_paise: number) => {
    if (!profile) return
    setProcessingPlan(plan)
    
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
      const { data: { session } } = await supabase.auth.getSession()

      // Step 1: Create backend verification
      const orderRes = await fetch(`${API_URL}/api/payment/create-order`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${session?.access_token}`
        },
        body: JSON.stringify({ plan, amount_paise })
      })

      if (!orderRes.ok) throw new Error("Could not create payment order. Integration key invalid or missed.")
      const orderData = await orderRes.json()

      // Step 2: Open customized Razorpay modal
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "AI Video Studio",
        description: `${plan.toUpperCase()} Plan Subscription`,
        order_id: orderData.order_id,
        prefill: {
          name: profile.full_name,
          email: profile.email
        },
        theme: { color: "#7C3AED" },
        handler: async function(payment_response: any) {
          toast.loading("Verifying payment...")
          try {
            const verifyRes = await fetch(`${API_URL}/api/payment/verify`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${session?.access_token}`
              },
              body: JSON.stringify({
                razorpay_order_id: payment_response.razorpay_order_id,
                razorpay_payment_id: payment_response.razorpay_payment_id,
                razorpay_signature: payment_response.razorpay_signature,
                plan: plan
              })
            })

            if (verifyRes.ok) {
              toast.dismiss()
              toast.success(`Upgrade successful! Your ${plan.toUpperCase()} plan is now active.`)
              setTimeout(() => {
                router.push("/dashboard")
              }, 1500)
            } else {
              throw new Error("Verification failed")
            }
          } catch (e: any) {
             toast.dismiss()
             toast.error(e.message || "Payment verification failed")
          } finally {
             setProcessingPlan(null)
          }
        },
        modal: {
          ondismiss: function() {
            toast.error("Payment modal naturally cancelled")
            setProcessingPlan(null)
          }
        }
      }

      const rzp = new (window as any).Razorpay(options)
      rzp.on('payment.failed', function (response: any){
         toast.error(response.error.description || "System failure while communicating with bank")
         setProcessingPlan(null)
      })
      rzp.open()

    } catch (e: any) {
      toast.error(e.message || "Payment initiation failed")
      setProcessingPlan(null)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center font-sans">
         <Loader2 className="w-12 h-12 text-violet-500 animate-spin mb-4" />
      </div>
    )
  }

  const currentPlan = profile?.plan || "free"

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 font-sans p-4 md:p-8 pb-32 selection:bg-violet-600/30">
      <div className="max-w-6xl mx-auto w-full pt-4 animate-in fade-in duration-500">
        
        <div className="w-full mb-12 pl-2">
          <Link href="/dashboard" className="inline-flex items-center text-slate-400 hover:text-white transition-colors font-semibold">
            <ArrowLeft className="w-5 h-5 mr-3" /> Back to Dashboard
          </Link>
        </div>

        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-black text-white mb-5 tracking-tight drop-shadow-[0_0_15px_rgba(255,255,255,0.1)]">
            Upgrade Your Plan
          </h1>
          <p className="text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Get more videos, unlock maximum generation lengths, and gain access to premium priority styles.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 items-stretch max-w-5xl mx-auto">
          {/* FREE */}
          <Card className={`bg-slate-900 border-slate-800 rounded-[2rem] overflow-hidden ${currentPlan === 'free' ? 'ring-2 ring-slate-500 shadow-xl' : 'shadow-lg'}`}>
            <CardContent className="p-8 pt-10">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-2xl font-bold text-slate-300">Free</h3>
                {currentPlan === 'free' && <Badge variant="outline" className="border-slate-500 text-slate-300">Current Plan</Badge>}
              </div>
              <div className="flex items-baseline gap-1 mb-8">
                <span className="text-5xl font-black text-slate-50">₹0</span>
                <span className="text-slate-400 font-medium">/ month</span>
              </div>
              <ul className="space-y-5 mb-10 w-full flex-grow">
                <PricingFeature text="2 videos/month" included />
                <PricingFeature text="60 second max" included />
                <PricingFeature text="720p quality" included />
                <PricingFeature text="With watermark" included={false} />
                <PricingFeature text="Slow processing queue" included={false} />
              </ul>
              <Button disabled className="w-full h-14 rounded-2xl bg-slate-800 text-slate-500 border border-slate-700 font-bold text-lg mt-auto">
                {currentPlan === 'free' ? 'Plan Already Active' : 'Free Plan (Downgrade)'}
              </Button>
            </CardContent>
          </Card>

          {/* PRO */}
          <Card className={`bg-slate-900 border-violet-500 rounded-[2rem] overflow-hidden shadow-2xl relative md:scale-105 z-10 
              ${currentPlan === 'pro' ? 'ring-4 ring-violet-500/50 shadow-[0_0_50px_rgba(124,58,237,0.3)]' : 'shadow-[0_0_30px_rgba(124,58,237,0.15)]'}
          `}>
            <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-indigo-500 via-violet-500 to-purple-500"></div>
            <div className="absolute top-0 inset-x-0 transform -translate-y-1/2 flex justify-center mt-3">
              {currentPlan !== 'pro' && (
                <span className="bg-violet-600 text-white text-[10px] sm:text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-wider shadow-lg flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-300" /> Most Popular
                </span>
              )}
            </div>
            <CardContent className="p-8 pt-12">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-2xl font-bold text-violet-400 flex items-center gap-2">
                   <Diamond className="w-6 h-6" /> Pro
                </h3>
                {currentPlan === 'pro' && <Badge className="bg-violet-600/20 border border-violet-500/30 text-violet-300 shadow-inner">Active Plan</Badge>}
              </div>
              <div className="flex items-baseline gap-1 mb-8">
                <span className="text-5xl font-black text-slate-50 drop-shadow-sm">₹499</span>
                <span className="text-slate-400 font-medium">/ month</span>
              </div>
              <ul className="space-y-5 mb-10 w-full flex-grow">
                <PricingFeature text="20 videos/month" included />
                <PricingFeature text="5 minute max" included />
                <PricingFeature text="1080p quality" included />
                <PricingFeature text="No watermark" included />
                <PricingFeature text="Fast processing" included />
                <PricingFeature text="Email support" included />
              </ul>
              
              {currentPlan === 'pro' ? (
                <Button disabled className="w-full h-14 rounded-2xl bg-violet-600/20 text-violet-400 border border-violet-500/30 font-bold text-lg shadow-inner">
                  Current Locked Plan
                </Button>
              ) : (
                <Button 
                   onClick={() => handleUpgrade('pro', 49900)} 
                   disabled={processingPlan !== null}
                   className="w-full h-14 rounded-2xl bg-violet-600 hover:bg-violet-700 text-white font-bold text-lg shadow-[0_10px_30px_-10px_rgba(124,58,237,0.5)] transition-all hover:-translate-y-1"
                >
                  {processingPlan === 'pro' ? <Loader2 className="w-6 h-6 animate-spin" /> : "Get Pro"}
                </Button>
              )}
            </CardContent>
          </Card>

          {/* BUSINESS */}
          <Card className={`bg-slate-900 border-yellow-500/40 rounded-[2rem] overflow-hidden h-fit 
              ${currentPlan === 'business' ? 'ring-2 ring-yellow-500/60 shadow-[0_0_30px_rgba(234,179,8,0.2)]' : 'shadow-xl'}
          `}>
             <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-yellow-500/50 to-transparent"></div>
            <CardContent className="p-8 pt-10">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-2xl font-bold text-yellow-500 flex items-center gap-2">
                  <Crown className="w-6 h-6" /> Business
                </h3>
                {currentPlan === 'business' && <Badge className="bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 shadow-inner">Current Plan</Badge>}
              </div>
              <div className="flex items-baseline gap-1 mb-8">
                <span className="text-5xl font-black text-slate-50 drop-shadow-sm">₹1499</span>
                <span className="text-slate-400 font-medium">/ month</span>
              </div>
              <ul className="space-y-5 mb-10 w-full flex-grow">
                <PricingFeature text="Unlimited videos" included />
                <PricingFeature text="15 minute max" included />
                <PricingFeature text="4K quality" included />
                <PricingFeature text="No watermark" included />
                <PricingFeature text="Highest priority" included />
                <PricingFeature text="12hr priority support" included />
              </ul>
              
              {currentPlan === 'business' ? (
                <Button disabled className="w-full h-14 rounded-2xl bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 font-bold text-lg shadow-inner">
                  Current Locked Plan
                </Button>
              ) : (
                <Button 
                   onClick={() => handleUpgrade('business', 149900)} 
                   disabled={processingPlan !== null}
                   variant="outline" 
                   className="w-full h-14 rounded-2xl border-yellow-500/50 text-yellow-500 hover:bg-yellow-500 hover:text-slate-900 font-bold text-lg transition-all shadow-[0_5px_20px_-10px_rgba(234,179,8,0.3)] hover:-translate-y-1"
                >
                  {processingPlan === 'business' ? <Loader2 className="w-6 h-6 animate-spin" /> : "Get Business"}
                </Button>
              )}
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  )
}

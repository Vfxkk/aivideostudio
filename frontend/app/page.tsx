import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Camera, Play, Check, X, Zap, Image as ImageIcon, Mic, Wand2, Download, ShieldCheck, Film } from 'lucide-react'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-900 text-slate-50 font-sans selection:bg-violet-600/30">
      {/* Navigation */}
      <nav className="flex items-center justify-between border-b border-slate-700/50 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50 px-6 py-4">
        <div className="flex items-center gap-2">
          <div className="bg-violet-600 p-2 rounded-lg">
            <Camera className="w-5 h-5 text-slate-50" />
          </div>
          <span className="text-xl font-bold hidden sm:block">AI Video Studio</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/auth/login" className="text-sm font-medium text-slate-300 hover:text-white transition-colors">Login</Link>
          <Button render={<Link href="/auth/signup" />} className="bg-violet-600 hover:bg-violet-700 text-slate-50 shadow-lg shadow-violet-600/20">
            Free mein shuru karo
          </Button>
        </div>
      </nav>

      <main className="flex flex-col items-center">
        {/* SECTION 1: HERO */}
        <section className="w-full max-w-6xl mx-auto px-6 pt-32 pb-24 text-center flex flex-col items-center relative">
          <Badge variant="outline" className="mb-8 border-violet-500/30 text-violet-300 bg-violet-500/10 px-4 py-1.5 rounded-full text-sm font-medium tracking-wide">
            <span className="text-violet-400 font-semibold mr-2">NEW</span> Script to Video in Minutes
          </Badge>
          
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-4 text-slate-50">
            Write Your Script,
            <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-400 to-indigo-600">
              Get Your Video Automatically
            </span>
          </h1>
          
          <p className="max-w-2xl mx-auto text-lg md:text-xl text-slate-400 mb-10 leading-relaxed">
            AI takes your script, analyzes scenes, generates images, adds realistic voiceovers, and edits the complete video for you. Effortless production.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center gap-4 mb-8">
            <Button size="lg" render={<Link href="/auth/signup" />} className="bg-violet-600 hover:bg-violet-700 text-white rounded-full px-8 text-lg h-14 w-full sm:w-auto shadow-[0_0_40px_-10px] shadow-violet-600 transition-all hover:scale-105">
              Start Free Trial &rarr;
            </Button>
            <Button size="lg" variant="outline" className="border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 rounded-full px-8 text-lg h-14 w-full sm:w-auto transition-all hover:scale-105">
              <Play className="w-5 h-5 mr-2" /> Watch Demo
            </Button>
          </div>
          
          <div className="flex flex-wrap justify-center items-center gap-6 text-sm text-slate-400 font-medium">
            <span className="flex items-center gap-1.5"><Check className="w-4 h-4 text-emerald-500" /> No credit card required</span>
            <span className="flex items-center gap-1.5"><Check className="w-4 h-4 text-emerald-500" /> 2 free videos included</span>
            <span className="flex items-center gap-1.5"><Check className="w-4 h-4 text-emerald-500" /> Ready in 2 minutes</span>
          </div>
          
          {/* Mockup Placeholder */}
          <div className="mt-20 w-full max-w-4xl rounded-2xl border border-slate-700 bg-slate-800/50 p-4 shadow-2xl relative overflow-hidden backdrop-blur-sm">
             <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-violet-500 to-transparent opacity-50"></div>
             <div className="rounded-lg bg-slate-900 border border-slate-700/50 aspect-video flex items-center justify-center overflow-hidden relative group">
               <div className="absolute inset-0 bg-slate-800/50 opacity-20"></div>
               <div className="relative z-10 flex flex-col items-center gap-4 group-hover:scale-110 transition-transform duration-500">
                  <div className="w-16 h-16 rounded-full bg-violet-600/20 text-violet-500 flex items-center justify-center border border-violet-500/30">
                    <Play className="w-8 h-8 ml-1" />
                  </div>
                  <p className="text-slate-400 font-medium">App Preview (UI Dashboard)</p>
               </div>
             </div>
          </div>
        </section>

        {/* SECTION 2: HOW IT WORKS */}
        <section className="w-full py-24 bg-slate-800/30 border-y border-slate-700/50">
          <div className="max-w-6xl mx-auto px-6">
            <h2 className="text-3xl md:text-5xl font-bold text-center mb-16 text-slate-50">Create Your Video in 3 Steps</h2>
            
            <div className="grid md:grid-cols-3 gap-8">
              <StepCard 
                step={1} 
                title="Write a Script" 
                desc="Type your video script in plain English or Hindi" 
                icon={<Film className="w-6 h-6" />} 
              />
              <StepCard 
                step={2} 
                title="Choose a Style" 
                desc="Cinematic, cartoon, or realistic — your choice" 
                icon={<ImageIcon className="w-6 h-6" />} 
              />
              <StepCard 
                step={3} 
                title="Get Your Video" 
                desc="AI handles everything — scenes, images, voice, and editing" 
                icon={<Wand2 className="w-6 h-6" />} 
              />
            </div>
          </div>
        </section>

        {/* SECTION 3: FEATURES */}
        <section className="w-full py-24 max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold text-slate-50 mb-4">Powerful AI Features</h2>
            <p className="text-slate-400 text-lg">A fully automated production pipeline in your browser.</p>
          </div>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <FeatureCard icon={<Zap />} title="AI Scene Breakdown" desc="Automatically splits your script into optimized scenes." />
            <FeatureCard icon={<ImageIcon />} title="HD Image Generation" desc="Creates stunning HD AI images for every single scene." />
            <FeatureCard icon={<Mic />} title="Multi-Language Voice" desc="Realistic voiceovers in both English and Hindi." />
            <FeatureCard icon={<Wand2 />} title="Auto Video Editing" desc="AI-powered color grading, transitions, and effects." />
            <FeatureCard icon={<Download />} title="Instant MP4 Download" desc="Download your finished video directly to your device." />
            <FeatureCard icon={<ShieldCheck />} title="Watermark-Free" desc="Professional videos without watermarks on Pro plans." />
          </div>
        </section>

        {/* SECTION 4: PRICING */}
        <section className="w-full py-24 bg-slate-800/30 border-y border-slate-700/50">
          <div className="max-w-6xl mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-5xl font-bold text-slate-50 mb-4">Simple, Transparent Pricing</h2>
              <p className="text-slate-400 text-lg">Choose the perfect plan for your needs.</p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8 items-center max-w-5xl mx-auto">
              {/* FREE */}
              <Card className="bg-slate-900 border-slate-700 h-fit rounded-2xl">
                <CardContent className="p-8">
                  <h3 className="text-2xl font-bold text-slate-300 mb-2">Free Forever</h3>
                  <div className="flex items-baseline gap-1 mb-8">
                    <span className="text-5xl font-bold text-slate-50">₹0</span>
                    <span className="text-slate-400">/ month</span>
                  </div>
                  <ul className="space-y-4 mb-8">
                    <PricingFeature text="2 videos/month" included />
                    <PricingFeature text="60 second max" included />
                    <PricingFeature text="720p quality" included />
                    <PricingFeature text="Has watermark" included={false} />
                    <PricingFeature text="Standard queue" included={false} />
                  </ul>
                  <Button variant="outline" className="w-full h-12 rounded-xl border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors" render={<Link href="/auth/signup" />}>
                    Get Started for Free
                  </Button>
                </CardContent>
              </Card>

              {/* PRO */}
              <Card className="bg-slate-800 border-violet-500 shadow-2xl shadow-violet-900/20 relative md:scale-105 z-10 rounded-2xl">
                <div className="absolute top-0 inset-x-0 transform -translate-y-1/2 flex justify-center">
                  <span className="bg-violet-600 text-white text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-wider shadow-lg">Most Popular</span>
                </div>
                <CardContent className="p-8 pt-10">
                  <h3 className="text-2xl font-bold text-violet-400 mb-2">Pro Plan</h3>
                  <div className="flex items-baseline gap-1 mb-8">
                    <span className="text-5xl font-bold text-slate-50">₹499</span>
                    <span className="text-slate-400">/ month</span>
                  </div>
                  <ul className="space-y-4 mb-8">
                    <PricingFeature text="20 videos/month" included />
                    <PricingFeature text="5 minute max" included />
                    <PricingFeature text="1080p quality" included />
                    <PricingFeature text="No watermark" included />
                    <PricingFeature text="Fast processing" included />
                    <PricingFeature text="Email support" included />
                  </ul>
                  <Button className="w-full h-12 rounded-xl bg-violet-600 hover:bg-violet-700 text-white shadow-lg transition-colors" render={<Link href="/auth/signup?plan=pro" />}>
                    Upgrade to Pro
                  </Button>
                </CardContent>
              </Card>

              {/* BUSINESS */}
              <Card className="bg-slate-900 border-yellow-500/40 h-fit rounded-2xl">
                <CardContent className="p-8">
                  <h3 className="text-2xl font-bold text-yellow-500 mb-2">Business Plan</h3>
                  <div className="flex items-baseline gap-1 mb-8">
                    <span className="text-5xl font-bold text-slate-50">₹1499</span>
                    <span className="text-slate-400">/ month</span>
                  </div>
                  <ul className="space-y-4 mb-8">
                    <PricingFeature text="Unlimited videos" included />
                    <PricingFeature text="15 minute max" included />
                    <PricingFeature text="4K quality" included />
                    <PricingFeature text="No watermark" included />
                    <PricingFeature text="Highest priority" included />
                    <PricingFeature text="12hr priority support" included />
                  </ul>
                  <Button variant="outline" className="w-full h-12 rounded-xl border-yellow-500/50 text-yellow-500 hover:bg-yellow-500/10 transition-colors" render={<Link href="/auth/signup?plan=business" />}>
                    Get Business Plan
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

      </main>

      {/* FOOTER */}
      <footer className="w-full py-12 px-6 border-t border-slate-800 text-center bg-slate-950">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-col md:flex-row items-center gap-2">
            <div className="flex items-center gap-2 mb-2 md:mb-0">
              <Camera className="w-5 h-5 text-violet-500" />
              <span className="font-bold text-slate-300">AI Video Studio</span>
            </div>
            <span className="text-slate-500 text-sm hidden md:inline ml-2 border-l border-slate-700 pl-4 py-1">Script to Video in Minutes</span>
          </div>
          <div className="flex gap-8 text-sm text-slate-500 font-medium">
            <Link href="#" className="hover:text-slate-300 transition-colors">Privacy Policy</Link>
            <Link href="#" className="hover:text-slate-300 transition-colors">Terms of Service</Link>
            <Link href="#" className="hover:text-slate-300 transition-colors">Contact</Link>
          </div>
          <p className="text-slate-600 text-sm">© 2024 AI Video Studio.</p>
        </div>
      </footer>
    </div>
  )
}

function StepCard({ step, title, desc, icon }: { step: number, title: string, desc: string, icon: React.ReactNode }) {
  return (
    <div className="bg-slate-800/80 backdrop-blur-md border border-slate-700 rounded-3xl p-8 relative overflow-hidden group hover:border-violet-500/50 transition-all duration-300">
      <div className="absolute top-0 right-0 w-32 h-32 bg-violet-600/5 rounded-bl-[100px] z-0 transition-all group-hover:bg-violet-600/10"></div>
      <div className="relative z-10">
        <div className="w-14 h-14 bg-slate-900 text-violet-400 rounded-full flex items-center justify-center text-xl font-black mb-8 border border-slate-700 shadow-inner group-hover:border-violet-500/50 transition-colors">
          {step}
        </div>
        <div className="text-violet-400 mb-4 bg-violet-500/10 w-fit p-3 rounded-2xl">{icon}</div>
        <h3 className="text-2xl font-bold mb-3 text-slate-50">{title}</h3>
        <p className="text-slate-400 leading-relaxed">{desc}</p>
      </div>
    </div>
  )
}

function FeatureCard({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
  return (
    <div className="p-6 rounded-2xl bg-slate-800/40 border border-slate-700/50 hover:bg-slate-800 transition-colors group cursor-default">
      <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-700 text-violet-400 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform shadow-inner group-hover:border-violet-500/30 group-hover:text-violet-300">
        {icon}
      </div>
      <h3 className="text-xl font-bold text-slate-100 mb-3">{title}</h3>
      <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
    </div>
  )
}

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

"use client";

import React, { useRef, useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { 
  Play, Sparkles, Target, Zap, Download, Shield, Edit3, ArrowRight,
  CheckCircle2, Menu, X, Github, Twitter, Linkedin, Mail, Inbox, UploadCloud
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function PremiumSaaSLandingPage() {
  const [isNavScrolled, setIsNavScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');

  // Stripe Payment Links — pulled from env at build time
  const STRIPE_LINKS = {
    pro: {
      monthly: process.env.NEXT_PUBLIC_STRIPE_PRO_MONTHLY || '/signup',
      yearly:  process.env.NEXT_PUBLIC_STRIPE_PRO_YEARLY  || '/signup',
    },
    agency: {
      monthly: process.env.NEXT_PUBLIC_STRIPE_AGENCY_MONTHLY || '/signup',
      yearly:  process.env.NEXT_PUBLIC_STRIPE_AGENCY_YEARLY  || '/signup',
    },
  }

  useEffect(() => {
    const handleScroll = () => {
      setIsNavScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-[#0B0F1A] text-gray-300 font-sans selection:bg-blue-500/30 selection:text-white overflow-x-hidden">
      <style dangerouslySetInnerHTML={{ __html: `
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700;9..40,800&family=Inter:wght@400;500;600&display=swap');
        
        body { font-family: 'Inter', sans-serif; }
        h1, h2, h3, h4, .font-heading { font-family: 'DM Sans', sans-serif; letter-spacing: -0.02em; }
        
        .glass-panel {
          background: rgba(31, 41, 55, 0.4);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border: 1px solid rgba(255, 255, 255, 0.08);
        }
        
        .premium-glow {
          box-shadow: 0 0 40px -10px rgba(59, 130, 246, 0.5);
        }
        
        .gradient-text {
          background: linear-gradient(to right, #60A5FA, #818CF8, #A78BFA);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }

        .bg-gradient-primary {
          background: linear-gradient(135deg, #3B82F6, #6366F1);
        }
        
        @keyframes typing {
          from { width: 0; }
          to { width: 100%; }
        }
        @keyframes blink-caret {
          from, to { border-color: transparent }
          50% { border-color: rgba(96, 165, 250, 1); }
        }
      `}} />

      {/* NAVBAR */}
      <nav 
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-300 px-6 lg:px-12 py-4 border-b",
          isNavScrolled 
            ? "bg-[#0B0F1A]/80 backdrop-blur-xl border-white/10 shadow-lg shadow-black/20" 
            : "bg-transparent border-transparent py-6"
        )}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-primary flex items-center justify-center premium-glow">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-heading font-bold text-xl text-white tracking-tight">Mr. Cold Mail</span>
          </div>
          
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm font-medium text-gray-400 hover:text-white transition-colors">Features</a>
            <a href="#how-it-works" className="text-sm font-medium text-gray-400 hover:text-white transition-colors">How It Works</a>
            <a href="#pricing" className="text-sm font-medium text-gray-400 hover:text-white transition-colors">Pricing</a>
            <a href="#" className="text-sm font-medium text-gray-400 hover:text-white transition-colors">Blog</a>
          </div>

          <div className="hidden md:flex items-center gap-4">
            <Link href="/login" className="text-sm font-medium text-gray-300 hover:text-white transition-colors px-4 py-2">
              Login
            </Link>
            <Link href="/signup" className="group relative px-5 py-2.5 rounded-full bg-blue-600 hover:bg-blue-500 text-sm font-semibold text-white transition-all hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(59,130,246,0.3)] hover:shadow-[0_0_30px_rgba(59,130,246,0.6)]">
              Start Free
              <span className="absolute inset-0 rounded-full ring-1 ring-inset ring-white/20 group-hover:ring-white/40"></span>
            </Link>
          </div>

          <button className="md:hidden text-white" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
            {isMobileMenuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 z-40 bg-[#0B0F1A]/95 backdrop-blur-3xl pt-24 px-6 md:hidden flex flex-col gap-6"
          >
            <a href="#features" onClick={() => setIsMobileMenuOpen(false)} className="text-xl font-heading font-medium text-white border-b border-white/10 pb-4">Features</a>
            <a href="#how-it-works" onClick={() => setIsMobileMenuOpen(false)} className="text-xl font-heading font-medium text-white border-b border-white/10 pb-4">How It Works</a>
            <a href="#pricing" onClick={() => setIsMobileMenuOpen(false)} className="text-xl font-heading font-medium text-white border-b border-white/10 pb-4">Pricing</a>
            <Link href="/login" className="text-xl font-heading font-medium text-gray-400 mt-8">Login</Link>
            <Link href="/signup" className="w-full text-center py-4 rounded-xl bg-blue-600 font-heading font-bold text-white text-lg mt-4">Start Free</Link>
          </motion.div>
        )}
      </AnimatePresence>

      {/* HERO SECTION */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
        {/* Background Gradients */}
        <div className="absolute top-0 right-0 -translate-y-12 translate-x-1/3 w-[800px] h-[800px] opacity-30 bg-blue-600/20 blur-[120px] rounded-full point-events-none" />
        <div className="absolute bottom-0 left-0 translate-y-1/3 -translate-x-1/3 w-[600px] h-[600px] opacity-20 bg-indigo-600/20 blur-[100px] rounded-full point-events-none" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10 grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
          
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="flex flex-col items-start"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass-panel border border-blue-500/30 bg-blue-500/10 text-blue-400 text-xs font-semibold uppercase tracking-wider mb-8">
              <Sparkles className="w-3.5 h-3.5" />
              AI Cold Email Platform
            </div>
            
            <h1 className="text-5xl lg:text-7xl font-heading font-extrabold text-white leading-[1.05] tracking-tight mb-6">
              Write 50 Personalized <br />
              <span className="gradient-text bg-clip-text text-transparent">Cold Emails</span> <br />
              in 5 Minutes
            </h1>
            
            <p className="text-lg text-gray-400 mb-10 max-w-lg leading-relaxed">
              Upload your leads and let our AI research each company, writing hyper-personalized outreach emails automatically at scale.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
              <Link href="/signup" className="group relative flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-white text-[#0B0F1A] font-semibold text-lg transition-all hover:scale-105 active:scale-95 shadow-[0_0_40px_rgba(255,255,255,0.2)] hover:shadow-[0_0_50px_rgba(255,255,255,0.4)]">
                Start Free
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <button className="flex items-center justify-center gap-2 px-8 py-4 rounded-xl glass-panel text-white font-medium hover:bg-white/5 transition-colors border border-white/10 hover:border-white/20">
                <Play className="w-5 h-5 fill-white" />
                Watch Demo
              </button>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.95, rotateY: 10, rotateX: 5 }}
            animate={{ opacity: 1, scale: 1, rotateY: -5, rotateX: 2 }}
            transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
            className="relative lg:h-[600px] flex items-center justify-center perspective-[1000px]"
          >
            {/* 3D Browser Mockup */}
            <div className="relative w-full max-w-[560px] glass-panel rounded-2xl border border-white/10 shadow-2xl overflow-hidden preserve-3d group hover:rotate-y-0 hover:rotate-x-0 transition-transform duration-700 ease-out shadow-[0_20px_80px_-20px_rgba(59,130,246,0.3)]">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent opacity-50" />
              
              {/* Header */}
              <div className="h-10 bg-[#111827] border-b border-white/10 flex items-center px-4 gap-2">
                <div className="flex gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
                  <div className="w-2.5 h-2.5 rounded-full bg-yellow-500" />
                  <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
                </div>
                <div className="mx-auto px-4 python bg-black/40 rounded text-xs text-gray-500 border border-white/5">app.mrcoldmail.com</div>
              </div>

              {/* Body */}
              <div className="flex bg-[#0B0F1A]/80 h-[380px]">
                {/* Sidebar */}
                <div className="w-1/3 border-r border-white/10 p-3 space-y-2">
                  <div className="p-2.5 rounded-lg bg-blue-500/10 border border-blue-500/20">
                     <div className="text-xs font-semibold text-white">Alex Chen</div>
                     <div className="text-[10px] text-gray-400">FinPay</div>
                  </div>
                  <div className="p-2.5 rounded-lg border border-transparent opacity-50">
                     <div className="text-xs font-semibold text-white">Sarah Jenkins</div>
                     <div className="text-[10px] text-gray-400">Stripe</div>
                  </div>
                  <div className="p-2.5 rounded-lg border border-transparent opacity-30">
                     <div className="text-xs font-semibold text-white">Mike Ross</div>
                     <div className="text-[10px] text-gray-400">Pearson Hardman</div>
                  </div>
                </div>
                {/* Editor */}
                <div className="w-2/3 p-5 relative">
                  <div className="flex items-center gap-2 mb-4 text-xs font-medium text-gray-400">
                    <Sparkles className="w-3.5 h-3.5 text-blue-400" /> AI Generating...
                  </div>
                  <div className="space-y-4">
                    <div className="text-sm font-semibold text-white">Subject: FinPay's recent Series B & expansion</div>
                    <div className="text-xs text-gray-300 leading-loose">
                      <div className="overflow-hidden whitespace-nowrap border-r-2 border-blue-400" style={{ animation: 'typing 2s steps(40, end), blink-caret .75s step-end infinite' }}>
                        Hey Alex, noticed FinPay's huge Series B.
                      </div>
                      <div className="overflow-hidden whitespace-nowrap border-r-2 border-transparent w-full mt-2" style={{ animation: 'typing 2s steps(40, end) 2s forwards', width: 0 }}>
                        Curious how you're handling outbound sales
                      </div>
                      <div className="overflow-hidden whitespace-nowrap border-r-2 border-transparent w-[80%] mt-2" style={{ animation: 'typing 1.5s steps(30, end) 4s forwards', width: 0 }}>
                        with the new European expansion?
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating UI Elements */}
            <motion.div 
              animate={{ y: [0, -10, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
              className="absolute -right-8 top-1/4 glass-panel bg-[#111827]/90 px-4 py-3 rounded-xl shadow-xl border border-white/10 flex items-center gap-3"
            >
               <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center">
                 <CheckCircle2 className="w-4 h-4 text-green-400" />
               </div>
               <div>
                 <div className="text-xs font-bold text-white">Website Scraped</div>
                 <div className="text-[10px] text-gray-400">finpay.io/news</div>
               </div>
            </motion.div>

            <motion.div 
              animate={{ y: [0, 10, 0] }}
              transition={{ repeat: Infinity, duration: 5, ease: "easeInOut", delay: 1 }}
              className="absolute -left-6 bottom-1/4 glass-panel bg-[#111827]/90 px-4 py-3 rounded-xl shadow-xl border border-white/10 flex items-center gap-3"
            >
               <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center">
                 <Target className="w-4 h-4 text-blue-400" />
               </div>
               <div>
                 <div className="text-xs font-bold text-white">Personalization</div>
                 <div className="text-[10px] text-gray-400">Match score: 98%</div>
               </div>
            </motion.div>

          </motion.div>
        </div>
      </section>

      {/* SOCIAL PROOF */}
      <section className="border-y border-white/5 bg-white/5 py-10 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-gray-500 mb-8">Trusted by 500+ founders & sales teams</p>
          <div className="flex flex-wrap justify-center gap-8 md:gap-16 opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
            {['Stripe', 'HubSpot', 'Notion', 'Zapier', 'Apollo'].map((logo) => (
              <span key={logo} className="text-xl md:text-2xl font-heading font-black text-white">{logo}</span>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="py-24 lg:py-32 relative">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl md:text-5xl font-heading font-bold text-white mb-6">Automate outreach in 3 steps</h2>
            <p className="text-gray-400 text-lg">We've simplified cold email to just three clicks. The AI does the heavy lifting so you don't have to.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: UploadCloud,
                title: "Upload Leads",
                desc: "Upload a CSV file of your prospects with names and domains.",
                delay: 0
              },
              {
                icon: Sparkles,
                title: "AI Personalizes Emails",
                desc: "AI researches each company website and generates tailored copy.",
                delay: 0.1
              },
              {
                icon: Mail,
                title: "Export & Send",
                desc: "Download as CSV or copy emails instantly into your sequencer.",
                delay: 0.2
              }
            ].map((step, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.6, delay: step.delay }}
                className="glass-panel p-8 rounded-2xl hover:-translate-y-2 transition-transform duration-300 group hover:border-blue-500/30"
              >
                <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 mb-6 group-hover:scale-110 group-hover:bg-blue-500/20 transition-all">
                  <step.icon className="w-6 h-6" />
                </div>
                <div className="text-sm font-bold text-blue-500 mb-2">Step {i + 1}</div>
                <h3 className="text-xl font-heading font-bold text-white mb-3">{step.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="py-24 lg:py-32 bg-[#111827]/50 border-y border-white/5 relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500/10 blur-[150px] rounded-full pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl md:text-5xl font-heading font-bold text-white mb-6">Everything you need to scale</h2>
            <p className="text-gray-400 text-lg">Stop relying on boring templates. Generate AI emails that sound like they were handwritten by your best SDR.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: Target, title: "AI Personalization", desc: "Our engine maps context correctly, mentioning actual recent events or value props." },
              { icon: Zap, title: "Website Scraping", desc: "Just provide a domain. We scrape their landing pages to understand exactly what they do." },
              { icon: Inbox, title: "Bulk Generation", desc: "Upload 500 leads and grab a coffee. We'll generate the campaign in under 10 minutes." },
              { icon: Edit3, title: "Live Email Editing", desc: "Double-check the AI's work with an integrated dual-pane editor before exporting." },
              { icon: Download, title: "Export Anywhere", desc: "Download clean CSVs formatted flawlessly for Lemlist, Apollo, Instantly, and more." },
              { icon: Shield, title: "Secure Data", desc: "We don't steal or share your lead lists. All data is processed securely and privately." }
            ].map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="bg-[#1F2937] border border-white/5 rounded-2xl p-6 hover:bg-[#1F2937]/80 hover:border-blue-500/30 transition-all hover:-translate-y-1 hover:shadow-[0_10px_40px_-15px_rgba(59,130,246,0.3)] group"
              >
                <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center text-gray-400 mb-5 group-hover:text-blue-400 group-hover:bg-blue-500/10 transition-colors">
                  <f.icon className="w-5 h-5" />
                </div>
                <h4 className="text-lg font-heading font-bold text-white mb-2">{f.title}</h4>
                <p className="text-sm text-gray-400 leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* PRODUCT DEMO AREA */}
      <section className="py-24 lg:py-40">
        <div className="max-w-5xl mx-auto px-6 relative">
          <div className="absolute inset-x-0 -top-20 h-64 bg-blue-500/10 blur-[100px] pointer-events-none" />
          
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="glass-panel p-2 rounded-2xl border border-white/10 shadow-[0_0_80px_-20px_rgba(59,130,246,0.25)] relative group overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
            <div className="bg-[#0B0F1A] rounded-xl overflow-hidden border border-white/5 min-h-[500px] flex flex-col md:flex-row relative z-10">
               
               {/* Left Pane */}
               <div className="w-full md:w-64 border-b md:border-b-0 md:border-r border-white/5 bg-[#111827]">
                 <div className="p-4 border-b border-white/5 font-semibold text-sm text-white">Campaign Leads</div>
                 <div className="p-2 space-y-1">
                   <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg cursor-pointer flex justify-between items-center">
                     <div>
                       <div className="text-xs font-bold text-white">Alex Chen</div>
                       <div className="text-[10px] text-gray-400">FinPay</div>
                     </div>
                     <CheckCircle2 className="w-4 h-4 text-blue-400" />
                   </div>
                   <div className="p-3 hover:bg-white/5 rounded-lg cursor-pointer transition-colors">
                     <div className="text-xs font-bold text-white">Maria Torres</div>
                     <div className="text-[10px] text-gray-400">PayStack</div>
                   </div>
                   <div className="p-3 hover:bg-white/5 rounded-lg cursor-pointer transition-colors">
                     <div className="text-xs font-bold text-white">James Wilson</div>
                     <div className="text-[10px] text-gray-400">Global Tech</div>
                   </div>
                 </div>
               </div>

               {/* Right Pane */}
               <div className="flex-1 p-6 md:p-10 relative">
                 <div className="inline-flex items-center gap-2 mb-6 px-3 py-1 bg-green-500/10 text-green-400 text-[10px] uppercase tracking-wider font-bold rounded-full">
                   <Target className="w-3 h-3" /> 100% Personalized
                 </div>
                 
                 <div className="space-y-4">
                   <div className="w-full bg-[#1F2937] p-3 rounded-lg border border-white/5 font-mono text-sm text-white">
                     Subj: Quick question about FinPay's B2B growth
                   </div>
                   <div className="w-full bg-[#1F2937] p-5 rounded-lg border border-white/5 font-mono text-sm text-gray-300 min-h-[240px] leading-relaxed relative overflow-hidden">
                     Hey Alex,<br/><br/>
                     Saw FinPay's recent launch of the B2B dashboard. Looks incredibly sleek compared to the legacy players.<br/><br/>
                     
                     <div className="relative inline-block w-full">
                       <span className="opacity-0 w-full inline-block" style={{ animation: 'typing 3s steps(60, end) infinite', color: 'transparent', backgroundClip: 'text' }}>
                         Curious if you're currently building out your outbound team to capitalize on the new feature set globally?
                       </span>
                       <span className="absolute left-0 top-0 overflow-hidden border-r-2 border-blue-500 whitespace-nowrap text-white" style={{ animation: 'typing 3s steps(60, end) infinite' }}>
                         Curious if you're currently building out your outbound team to capitalize on the new feature set globally?
                       </span>
                     </div>
                   </div>
                 </div>

                 <div className="absolute bottom-6 right-6 flex gap-3">
                    <button className="px-4 py-2 text-xs font-semibold text-gray-300 bg-[#1F2937] hover:bg-white/10 rounded-lg transition-colors border border-white/5">Regenerate</button>
                    <button className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors shadow">Save & Next</button>
                 </div>
               </div>

            </div>
          </motion.div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="py-24 lg:py-40 relative overflow-hidden">
        {/* Background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[700px] bg-blue-600/10 blur-[150px] rounded-full pointer-events-none" />
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-indigo-600/10 blur-[120px] rounded-full pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
          
          {/* Header */}
          <div className="text-center max-w-3xl mx-auto mb-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold uppercase tracking-wider mb-6">
              <Sparkles className="w-3.5 h-3.5" />
              Simple, Risk-Free Pricing
            </div>
            <h2 className="text-4xl md:text-6xl font-heading font-extrabold text-white mb-6 tracking-tight leading-[1.05]">
              Start free.<br />
              <span className="gradient-text">Upgrade when you love it.</span>
            </h2>
            <p className="text-gray-400 text-xl leading-relaxed max-w-2xl mx-auto">
              Try the full platform with 10 free leads — no credit card, no commitment. 
              When you're ready to scale, our plans make the decision obvious.
            </p>
          </div>

          {/* Trust bar */}
          <div className="flex flex-wrap justify-center items-center gap-6 md:gap-10 mb-14 text-xs font-semibold text-gray-500 uppercase tracking-widest">
            {[
              { icon: '🔒', text: 'No credit card required' },
              { icon: '↩️', text: '14-day money-back guarantee' },
              { icon: '⚡', text: 'Cancel anytime' },
              { icon: '👥', text: 'Trusted by 500+ founders' },
            ].map((t, i) => (
              <div key={i} className="flex items-center gap-2">
                <span>{t.icon}</span>
                <span>{t.text}</span>
              </div>
            ))}
          </div>

          {/* Billing toggle */}
          <div className="flex justify-center mb-14">
            <div className="inline-flex bg-[#1F2937] border border-white/10 rounded-full p-1 shadow-inner">
              <button 
                onClick={() => setBillingCycle('monthly')}
                className={cn("px-6 py-2.5 rounded-full text-sm font-bold transition-all duration-300", billingCycle === 'monthly' ? "bg-blue-600 text-white shadow-lg shadow-blue-600/30" : "text-gray-400 hover:text-white")}
              >
                Monthly
              </button>
              <button 
                onClick={() => setBillingCycle('yearly')}
                className={cn("px-6 py-2.5 rounded-full text-sm font-bold transition-all duration-300 flex items-center gap-2.5", billingCycle === 'yearly' ? "bg-blue-600 text-white shadow-lg shadow-blue-600/30" : "text-gray-400 hover:text-white")}
              >
                Yearly 
                <span className="bg-green-500/20 text-green-400 text-[10px] px-2.5 py-0.5 rounded-full font-black uppercase tracking-wider border border-green-500/20">
                  SAVE 40%
                </span>
              </button>
            </div>
          </div>

          {/* Pricing Cards */}
          <div className="grid md:grid-cols-3 gap-6 lg:gap-8 max-w-6xl mx-auto items-center">

            {/* ── FREE TRIAL ── */}
            <motion.div
              whileHover={{ y: -6 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              className="glass-panel p-8 rounded-3xl border border-white/10 flex flex-col relative overflow-hidden group"
            >
              <div className="absolute inset-0 bg-gradient-to-b from-white/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

              <div className="mb-6">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-gray-500 mb-3">
                  Free Trial
                </span>
                <h3 className="text-2xl font-heading font-extrabold text-white mb-1">Get Started</h3>
                <p className="text-sm text-gray-400">Perfect for exploring. No risk, zero friction.</p>
              </div>

              <div className="font-heading text-5xl font-extrabold text-white mb-1">
                $0
              </div>
              <p className="text-sm text-gray-500 mb-8">Free forever · No credit card</p>

              <ul className="space-y-3.5 mb-10 flex-1">
                {[
                  '10 AI-personalized emails',
                  'Full platform access',
                  'CSV export included',
                  'Live email editor',
                  'No time limit on trial',
                ].map((f) => (
                  <li key={f} className="flex items-start gap-3 text-sm text-gray-300">
                    <CheckCircle2 className="w-4.5 h-4.5 text-green-400 shrink-0 mt-0.5" />
                    {f}
                  </li>
                ))}
              </ul>

              <div className="space-y-3">
                <Link 
                  href="/signup" 
                  className="block w-full text-center py-3.5 rounded-2xl border-2 border-white/15 font-bold text-white hover:bg-white/5 hover:border-white/30 transition-all text-sm tracking-wide"
                >
                  Start Free Trial →
                </Link>
                <p className="text-center text-[11px] text-gray-600 font-medium">Try it free. Upgrade only if you love it.</p>
              </div>
            </motion.div>

            {/* ── PRO (Most Popular) ── */}
            <motion.div
              whileHover={{ y: -8 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              className="relative rounded-3xl border border-blue-500/60 bg-[#1F2937]/90 flex flex-col p-8 md:scale-105 z-10 shadow-[0_0_60px_-10px_rgba(59,130,246,0.35)]"
            >
              {/* Glow ring */}
              <div className="absolute inset-0 rounded-3xl bg-gradient-to-b from-blue-500/10 to-indigo-600/5 pointer-events-none" />

              {/* Most Popular badge */}
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-5 py-1.5 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 shadow-lg shadow-blue-600/40 border border-blue-400/30">
                <Zap className="w-3 h-3 text-yellow-300 fill-yellow-300" />
                <span className="text-[10px] font-black uppercase tracking-[0.15em] text-white">Most Popular</span>
              </div>

              <div className="mb-6 mt-3">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-blue-400 mb-3">
                  Pro Plan
                </span>
                <h3 className="text-2xl font-heading font-extrabold text-white mb-1">Scale Outreach</h3>
                <p className="text-sm text-gray-400">Perfect for founders & sales teams ready to grow.</p>
              </div>

              <div className="flex items-end gap-1 mb-1">
                <span className="font-heading text-5xl font-extrabold text-white">
                  ${billingCycle === 'monthly' ? '29' : '17'}
                </span>
                <span className="text-gray-400 font-medium pb-2">/mo</span>
              </div>
              {billingCycle === 'yearly' && (
                <p className="text-green-400 text-xs font-bold mb-1">
                  You save $144/year 🎉
                </p>
              )}
              <p className="text-xs text-gray-500 mb-8">
                {billingCycle === 'yearly' ? 'Billed $204/year' : 'Billed monthly · cancel anytime'}
              </p>

              {/* Value Statement */}
              <div className="p-3.5 rounded-xl bg-blue-500/10 border border-blue-500/20 mb-6">
                <p className="text-xs text-blue-300 font-semibold leading-relaxed">
                  💡 At $29/mo, this pays for itself with a single closed deal. Most users generate 300+ emails in their first campaign.
                </p>
              </div>

              <ul className="space-y-3.5 mb-10 flex-1">
                {[
                  '300 AI emails per month',
                  'Automatic website scraping',
                  'Advanced AI personalization',
                  '2 Email variants per lead',
                  'Saved templates library',
                  'CSV export (all formats)',
                  'AI Improve button',
                  'Priority support',
                ].map((f) => (
                  <li key={f} className="flex items-start gap-3 text-sm text-white font-medium">
                    <CheckCircle2 className="w-4.5 h-4.5 text-blue-400 shrink-0 mt-0.5" />
                    {f}
                  </li>
                ))}
              </ul>

              <div className="space-y-3">
                <a
                  href={STRIPE_LINKS.pro[billingCycle]}
                  className="block w-full text-center py-4 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 font-black text-white text-sm tracking-wide transition-all shadow-xl shadow-blue-600/30 hover:shadow-blue-500/40 hover:scale-[1.02] active:scale-[0.98]"
                >
                  Start Scaling Outreach →
                </a>
                <p className="text-center text-[11px] text-gray-500 font-medium">
                  ✓ 14-day money-back guarantee · Cancel anytime
                </p>
              </div>
            </motion.div>

            {/* ── AGENCY ── */}
            <motion.div
              whileHover={{ y: -6 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              className="glass-panel p-8 rounded-3xl border border-white/10 flex flex-col relative overflow-hidden group"
            >
              <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/[0.04] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

              <div className="absolute top-6 right-6">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-black uppercase tracking-wider">
                  Teams
                </span>
              </div>

              <div className="mb-6">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-gray-500 mb-3">
                  Agency Plan
                </span>
                <h3 className="text-2xl font-heading font-extrabold text-white mb-1">Full Power Mode</h3>
                <p className="text-sm text-gray-400">Built for agencies and growing outbound teams.</p>
              </div>

              <div className="flex items-end gap-1 mb-1">
                <span className="font-heading text-5xl font-extrabold text-white">
                  ${billingCycle === 'monthly' ? '69' : '41'}
                </span>
                <span className="text-gray-400 font-medium pb-2">/mo</span>
              </div>
              {billingCycle === 'yearly' && (
                <p className="text-green-400 text-xs font-bold mb-1">
                  You save $336/year 🎉
                </p>
              )}
              <p className="text-xs text-gray-500 mb-8">
                {billingCycle === 'yearly' ? 'Billed $492/year' : 'Billed monthly · cancel anytime'}
              </p>

              <ul className="space-y-3.5 mb-10 flex-1">
                {[
                  '2,000 AI emails per month',
                  '5 Team seats included',
                  'All Pro features',
                  'Unlimited campaigns',
                  'White-label CSV exports',
                  'Advanced analytics',
                  'Dedicated account manager',
                  'API access (coming soon)',
                ].map((f) => (
                  <li key={f} className="flex items-start gap-3 text-sm text-gray-300">
                    <CheckCircle2 className="w-4.5 h-4.5 text-indigo-400 shrink-0 mt-0.5" />
                    {f}
                  </li>
                ))}
              </ul>

              <div className="space-y-3">
                <a
                  href={STRIPE_LINKS.agency[billingCycle]}
                  className="block w-full text-center py-3.5 rounded-2xl border-2 border-indigo-500/40 bg-indigo-500/10 font-bold text-indigo-300 hover:bg-indigo-500/20 hover:border-indigo-400/60 hover:text-white transition-all text-sm tracking-wide"
                >
                  Get Agency Access →
                </a>
                <p className="text-center text-[11px] text-gray-600 font-medium">
                  ✓ 14-day money-back guarantee
                </p>
              </div>
            </motion.div>
          </div>

          {/* Compare table mini */}
          <div className="mt-20 max-w-4xl mx-auto">
            <p className="text-center text-sm font-bold text-gray-500 uppercase tracking-widest mb-10">Compare all features</p>
            <div className="bg-[#111827] border border-white/5 rounded-2xl overflow-hidden">
              <div className="grid grid-cols-4 text-xs font-black uppercase tracking-widest text-gray-500 border-b border-white/5">
                <div className="p-4">Feature</div>
                <div className="p-4 text-center">Free</div>
                <div className="p-4 text-center text-blue-400">Pro</div>
                <div className="p-4 text-center text-indigo-400">Agency</div>
              </div>
              {[
                ['AI Emails / month', '10', '300', '2,000'],
                ['Website scraping', '✕', '✓', '✓'],
                ['AI Improve button', '✕', '✓', '✓'],
                ['CSV export', '✓', '✓', '✓'],
                ['Team seats', '1', '1', '5'],
                ['Saved templates', '✕', '✓', '✓'],
                ['Priority support', '✕', '✓', '✓'],
                ['Analytics dashboard', '✕', '✕', '✓'],
              ].map(([feature, free, pro, agency], i) => (
                <div key={i} className={cn("grid grid-cols-4 text-sm border-b border-white/5 last:border-0", i % 2 === 0 ? 'bg-white/[0.01]' : '')}>
                  <div className="p-4 font-medium text-gray-400">{feature}</div>
                  <div className="p-4 text-center text-gray-500 font-semibold">{free}</div>
                  <div className="p-4 text-center text-white font-bold">{pro}</div>
                  <div className="p-4 text-center text-gray-300 font-semibold">{agency}</div>
                </div>
              ))}
            </div>
          </div>

          {/* FAQ-style objection handlers */}
          <div className="mt-16 grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {[
              {
                q: "Is there really no credit card required?",
                a: "100%. Your free trial is no-strings-attached. We only ask for payment when you decide to upgrade."
              },
              {
                q: "What happens if I hit my email limit?",
                a: "You'll get a clear notification. You can upgrade instantly or wait for the next monthly reset — your data stays safe."
              },
              {
                q: "Can I cancel anytime?",
                a: "Yes, always. Cancel in one click from your billing page. No awkward calls, no hidden fees."
              }
            ].map((faq, i) => (
              <div key={i} className="p-6 rounded-2xl bg-[#1F2937]/50 border border-white/5">
                <p className="text-white font-bold text-sm mb-2">{faq.q}</p>
                <p className="text-gray-400 text-sm leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>

          {/* Bottom CTA nudge */}
          <div className="mt-16 text-center">
            <p className="text-gray-400 text-lg mb-6">
              Still on the fence? <span className="text-white font-bold">Try the free plan.</span> You have nothing to lose.
            </p>
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 px-10 py-4 rounded-2xl bg-white text-[#0B0F1A] font-black text-base transition-all hover:scale-105 active:scale-95 shadow-[0_0_40px_rgba(255,255,255,0.15)] hover:shadow-[0_0_60px_rgba(255,255,255,0.3)]"
            >
              Start Free — No Credit Card
              <ArrowRight className="w-5 h-5" />
            </Link>
            <p className="text-xs text-gray-600 mt-3 font-medium">Joins 500+ founders already scaling outreach with AI</p>
          </div>
        </div>
      </section>


      {/* TESTIMONIALS */}
      <section className="py-24 bg-[#0B0F1A] border-y border-white/5 relative">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
           <h2 className="text-3xl font-heading font-bold text-center text-white mb-16">Loved by go-to-market teams</h2>
           
           <div className="grid md:grid-cols-3 gap-6">
             {[
               { q: "This tool saved me 10 hours every week writing cold emails. It's essentially an SDR that never sleeps.", n: "Alex Johnson", r: "Founder @ SaaSify" },
               { q: "The website scraping feature is magical. Prospects reply thinking I spent 30 minutes researching them.", n: "Sarah Lee", r: "Head of Sales @ TechGrow" },
               { q: "We increased our reply rate from 2% to 11% using the personalized generation. Absolute game changer.", n: "Mark Rivers", r: "Agency Partner" }
             ].map((t, i) => (
               <div key={i} className="bg-[#111827] p-8 rounded-2xl border border-white/5 hover:border-white/10 transition-colors">
                  <div className="text-blue-500 mb-6 flex gap-1">★★★★★</div>
                  <p className="text-gray-300 text-sm leading-relaxed mb-8">"{t.q}"</p>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold">{t.n[0]}</div>
                    <div>
                      <div className="text-sm font-semibold text-white">{t.n}</div>
                      <div className="text-xs text-gray-500">{t.r}</div>
                    </div>
                  </div>
               </div>
             ))}
           </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="py-32 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-[#0B0F1A] to-[#111827] pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] h-[80vw] md:w-[600px] md:h-[600px] bg-blue-600/20 blur-[150px] rounded-full point-events-none" />
        
        <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
          <h2 className="text-4xl md:text-6xl font-heading font-extrabold text-white tracking-tight mb-8">
            Start sending better <br /> <span className="gradient-text">cold emails today</span>
          </h2>
          <p className="text-xl text-gray-400 mb-10">Join 500+ professionals scaling their outbound pipeline automatically.</p>
          
          <Link href="/signup" className="inline-flex items-center justify-center gap-2 px-10 py-5 rounded-2xl bg-white text-[#0B0F1A] font-bold text-xl transition-all hover:scale-105 active:scale-95 shadow-[0_0_50px_rgba(255,255,255,0.15)] hover:shadow-[0_0_80px_rgba(255,255,255,0.3)]">
            Create Free Account
          </Link>
          <p className="text-sm text-gray-500 mt-6 mt-4">No credit card required · 10 free leads</p>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/10 bg-[#0B0F1A] py-16 px-6 lg:px-12">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-5 gap-10">
           
           <div className="col-span-2">
             <div className="flex items-center gap-2.5 mb-6">
                <div className="w-6 h-6 rounded bg-gradient-primary flex items-center justify-center">
                  <Sparkles className="w-3 h-3 text-white" />
                </div>
                <span className="font-heading font-bold text-lg text-white">Mr. Cold Mail</span>
             </div>
             <p className="text-sm text-gray-500 max-w-sm mb-8">
               The premier AI cold email personalization platform for the modern sales era.
             </p>
             <div className="flex gap-4">
               <a href="#" className="w-10 h-10 rounded-full glass-panel flex items-center justify-center text-gray-400 hover:text-white transition-colors">
                 <Twitter className="w-4 h-4" />
               </a>
               <a href="#" className="w-10 h-10 rounded-full glass-panel flex items-center justify-center text-gray-400 hover:text-white transition-colors">
                 <Github className="w-4 h-4" />
               </a>
               <a href="#" className="w-10 h-10 rounded-full glass-panel flex items-center justify-center text-gray-400 hover:text-white transition-colors">
                 <Linkedin className="w-4 h-4" />
               </a>
             </div>
           </div>

           <div>
             <h4 className="text-white font-semibold mb-6">Product</h4>
             <ul className="space-y-4 text-sm text-gray-500">
               <li><a href="#" className="hover:text-blue-400 transition-colors">Features</a></li>
               <li><a href="#" className="hover:text-blue-400 transition-colors">Pricing</a></li>
               <li><a href="#" className="hover:text-blue-400 transition-colors">Changelog</a></li>
             </ul>
           </div>

           <div>
             <h4 className="text-white font-semibold mb-6">Resources</h4>
             <ul className="space-y-4 text-sm text-gray-500">
               <li><a href="#" className="hover:text-blue-400 transition-colors">Blog</a></li>
               <li><a href="#" className="hover:text-blue-400 transition-colors">Help Center</a></li>
               <li><a href="#" className="hover:text-blue-400 transition-colors">Email Templates</a></li>
             </ul>
           </div>

           <div>
             <h4 className="text-white font-semibold mb-6">Company</h4>
             <ul className="space-y-4 text-sm text-gray-500">
               <li><a href="#" className="hover:text-blue-400 transition-colors">About Us</a></li>
               <li><a href="#" className="hover:text-blue-400 transition-colors">Terms of Service</a></li>
               <li><a href="#" className="hover:text-blue-400 transition-colors">Privacy Policy</a></li>
             </ul>
           </div>

        </div>
        
        <div className="max-w-7xl mx-auto mt-16 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-gray-600">
          <p>© 2026 Mr. Cold Mail. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-gray-400">Status</a>
            <a href="#" className="hover:text-gray-400">Security</a>
          </div>
        </div>
      </footer>

    </div>
  );
}


'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { 
    ArrowRight, 
    Zap, 
    MousePointer2, 
    Layers, 
    Rocket, 
    Layout, 
    Compass, 
    Calendar,
    Mail
} from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import placeholderImages from '@/app/lib/placeholder-images.json';

export function LandingPage() {
  const animations = {
    fadeIn: { 
        initial: { opacity: 0, y: 30 }, 
        whileInView: { opacity: 1, y: 0 }, 
        viewport: { once: true }, 
        transition: { duration: 0.8, ease: "easeOut" } 
    }
  };

  return (
    <div className="space-y-32 sm:space-y-48 pb-20">
      
      {/* HERO SECTION */}
      <section className="px-6 pt-20">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-[45%_55%] gap-12 items-center">
            <motion.div 
                className="space-y-8"
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
            >
                <p className="text-[#3f48cc] text-[11px] font-black tracking-[0.2em] uppercase">A software & saas development studio</p>
                <h1 className="text-5xl sm:text-7xl font-bold tracking-tight leading-[1.05] text-black">
                    Software for the way you work
                </h1>
                <p className="text-lg text-gray-600 font-medium leading-relaxed max-w-lg">
                    We design, build and scale custom software and SaaS products that turn ideas into lasting, everyday value.
                </p>
                <div className="flex gap-4 pt-2">
                    <Button className="h-14 px-8 rounded-full bg-[#3f48cc] text-white hover:bg-[#353da6] font-bold text-sm gap-2 group">
                        Start a project <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </Button>
                    <Button variant="outline" className="h-14 px-8 rounded-full border-gray-200 text-gray-700 font-bold text-sm bg-white/50 backdrop-blur-sm">
                        See our work
                    </Button>
                </div>
                <div className="flex flex-wrap gap-8 pt-8 opacity-40">
                    <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest"><Zap className="h-4 w-4" /> Product strategy</div>
                    <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest"><Layers className="h-4 w-4" /> Design & build</div>
                    <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest"><Rocket className="h-4 w-4" /> Launch & scale</div>
                </div>
            </motion.div>

            <motion.div 
                className="relative hidden lg:block"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1 }}
            >
                {/* Layered UI Simulation */}
                <div className="relative aspect-[4/3] w-full">
                    {/* Main UI Card */}
                    <div className="absolute top-0 right-0 w-[90%] bg-white rounded-3xl shadow-[0_40px_100px_rgba(0,0,0,0.12)] p-1 overflow-hidden ring-1 ring-black/5">
                        <img 
                          src={placeholderImages.branding.hero_ui_main.url} 
                          alt="Interface mockup" 
                          className="w-full h-full object-cover rounded-[20px]"
                          data-ai-hint="software dashboard"
                        />
                    </div>
                    {/* Floating Component 1 */}
                    <div className="absolute top-1/4 -left-10 w-[240px] bg-white rounded-2xl shadow-2xl p-4 ring-1 ring-black/5 animate-bounce-slow">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-8 h-8 rounded-lg bg-[#3f48cc]/10 flex items-center justify-center text-[#3f48cc]"><Calendar className="h-4 w-4" /></div>
                            <span className="font-bold text-sm">Scheduling</span>
                        </div>
                        <div className="space-y-2">
                            <div className="h-2 w-full bg-gray-100 rounded-full" />
                            <div className="h-2 w-2/3 bg-gray-100 rounded-full" />
                        </div>
                    </div>
                    {/* Floating Component 2 */}
                    <div className="absolute bottom-1/4 -right-4 w-[280px] bg-white/80 backdrop-blur-xl rounded-2xl shadow-2xl p-4 ring-1 ring-black/5 border border-white/50">
                        <div className="flex items-center justify-between mb-4">
                            <span className="text-[10px] font-black uppercase text-gray-400">Availability</span>
                            <div className="h-4 w-8 bg-[#3f48cc] rounded-full relative"><div className="absolute right-0.5 top-0.5 h-3 w-3 bg-white rounded-full" /></div>
                        </div>
                        <div className="h-8 w-full bg-indigo-50 rounded-lg" />
                    </div>
                </div>
            </motion.div>
        </div>
      </section>

      {/* SELECTED WORK SECTION */}
      <section id="work" className="px-6">
        <div className="max-w-7xl mx-auto space-y-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div className="space-y-2">
                    <h2 className="text-4xl font-bold tracking-tight text-black">Selected work</h2>
                    <p className="text-gray-500 font-medium">A look at recent products we've designed and built with our partners.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                {/* Raylo Card */}
                <motion.div {...animations.fadeIn} className="group">
                    <div className="aspect-[3/2] bg-[#f0f2ff] rounded-[2.5rem] overflow-hidden mb-6 border border-black/5 shadow-sm group-hover:shadow-xl transition-all duration-500">
                        <img src={placeholderImages.branding.work_raylo.url} alt="Raylo dashboard" className="w-full h-full object-cover p-12 group-hover:scale-105 transition-transform duration-700" data-ai-hint="minimal dashboard" />
                    </div>
                    <div className="flex justify-between items-start">
                        <div className="space-y-1">
                            <h3 className="text-xl font-bold text-black">Raylo</h3>
                            <p className="text-sm text-gray-500 font-medium">A collaborative project hub for modern teams.</p>
                        </div>
                        <Link href="/" className="flex items-center gap-1.5 text-[11px] font-black uppercase text-[#3f48cc] group-hover:gap-2 transition-all">
                            View case study <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                    </div>
                </motion.div>

                {/* Ledgerly Card */}
                <motion.div {...animations.fadeIn} className="group">
                    <div className="aspect-[3/2] bg-[#f7f2ff] rounded-[2.5rem] overflow-hidden mb-6 border border-black/5 shadow-sm group-hover:shadow-xl transition-all duration-500">
                        <img src={placeholderImages.branding.work_ledgerly.url} alt="Ledgerly interface" className="w-full h-full object-cover p-12 group-hover:scale-105 transition-transform duration-700" data-ai-hint="finance app" />
                    </div>
                    <div className="flex justify-between items-start">
                        <div className="space-y-1">
                            <h3 className="text-xl font-bold text-black">Ledgerly</h3>
                            <p className="text-sm text-gray-500 font-medium">A lightweight billing and revenue platform for growing businesses.</p>
                        </div>
                        <Link href="/" className="flex items-center gap-1.5 text-[11px] font-black uppercase text-[#3f48cc] group-hover:gap-2 transition-all">
                            View case study <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                    </div>
                </motion.div>
            </div>
        </div>
      </section>

      {/* WHAT WE DO SECTION */}
      <section className="px-6 py-12">
        <div className="max-w-7xl mx-auto border-t border-gray-100 pt-24 grid grid-cols-1 lg:grid-cols-[30%_1fr] gap-20">
            <div className="space-y-4">
                <h2 className="text-4xl font-bold text-black">What we do</h2>
                <p className="text-gray-500 font-medium leading-relaxed">
                    End-to-end product development for ambitious teams, from first idea to scalable SaaS.
                </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                <div className="space-y-6">
                    <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-[#3f48cc]"><Layout className="h-6 w-6" /></div>
                    <h3 className="text-xl font-bold">Product & platform development</h3>
                    <p className="text-sm text-gray-500 font-medium leading-relaxed">
                        Custom software and SaaS products designed for real-world impact. We focus on scalability, performance, and user adoption.
                    </p>
                    <Link href="/" className="flex items-center gap-1.5 text-[11px] font-black uppercase text-[#3f48cc] hover:gap-2 transition-all">
                        Explore development <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                </div>
                <div className="space-y-6">
                    <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-[#3f48cc]"><Compass className="h-6 w-6" /></div>
                    <h3 className="text-xl font-bold">Product strategy & design</h3>
                    <p className="text-sm text-gray-500 font-medium leading-relaxed">
                        Turn opportunities into clear roadmaps, thoughtful UX and high-performing products. We bridge the gap between business goals and user needs.
                    </p>
                    <Link href="/" className="flex items-center gap-1.5 text-[11px] font-black uppercase text-[#3f48cc] hover:gap-2 transition-all">
                        Explore strategy & design <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                </div>
            </div>
        </div>
      </section>

      {/* BUILD PROCESS SECTION */}
      <section id="process" className="px-6">
        <div className="max-w-7xl mx-auto space-y-12">
            <div className="text-center space-y-3">
                <h2 className="text-4xl font-bold text-black">Our build process</h2>
                <p className="text-gray-500 font-medium">A focused, collaborative approach that gets from idea to a product people love.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    { step: 1, title: 'Define', desc: 'Align on goals, users and outcomes.', img: placeholderImages.branding.process_define.url },
                    { step: 2, title: 'Build', desc: 'Design, develop and iterate together.', img: placeholderImages.branding.process_build.url },
                    { step: 3, title: 'Launch', desc: 'Ship with confidence and keep improving.', img: placeholderImages.branding.process_launch.url },
                ].map((item, idx) => (
                    <motion.div key={idx} {...animations.fadeIn} transition={{ delay: idx * 0.1 }}>
                        <div className="aspect-[4/3] rounded-3xl overflow-hidden mb-6 border border-black/5 shadow-sm">
                            <img src={item.img} alt={item.title} className="w-full h-full object-cover" data-ai-hint="team workshop" />
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="h-8 w-8 rounded-full bg-indigo-50 text-[#3f48cc] flex items-center justify-center font-bold text-sm shrink-0">
                                {item.step}
                            </div>
                            <div>
                                <h3 className="font-bold text-lg">{item.title}</h3>
                                <p className="text-sm text-gray-500 font-medium">{item.desc}</p>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
      </section>

      {/* FINAL CTA SECTION */}
      <section className="px-6 py-12">
        <motion.div 
            className="max-w-7xl mx-auto p-12 sm:p-24 rounded-[3.5rem] bg-gradient-to-br from-[#3f48cc] to-[#5d67e6] text-white overflow-hidden relative"
            {...animations.fadeIn}
        >
            <div className="absolute top-0 right-0 p-8 opacity-10"><Rocket className="h-64 w-64 rotate-12" /></div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">
                <div className="space-y-6">
                    <h2 className="text-4xl sm:text-5xl font-bold leading-tight">Let's build something together</h2>
                    <p className="text-indigo-100 font-medium max-w-md">
                        Tell us about your idea, your goals, or the challenge you're facing. We'll get back to you within one business day.
                    </p>
                </div>
                
                <div className="flex flex-col sm:flex-row items-center gap-3 bg-white/10 p-2 rounded-[2rem] backdrop-blur-md">
                    <div className="flex-1 w-full relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-white/50" />
                        <input 
                            placeholder="Your email address" 
                            className="w-full h-14 bg-transparent pl-12 pr-4 outline-none text-white font-medium placeholder:text-white/40"
                        />
                    </div>
                    <Button className="w-full sm:w-auto h-14 px-8 rounded-full bg-white text-[#3f48cc] hover:bg-indigo-50 font-black uppercase text-[11px] tracking-widest shadow-xl">
                        Start a project <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                </div>
            </div>
        </motion.div>
      </section>

    </div>
  );
}

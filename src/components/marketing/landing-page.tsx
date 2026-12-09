'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { 
    CircleCheckBig, 
    Sparkles, 
    ArrowRight, 
    Smartphone,
    Package,
    Utensils,
    Monitor,
    CreditCard,
    Zap,
    Search,
    HardDrive,
    BookOpen,
    Rocket,
    TriangleAlert,
    CheckCircle,
    Mail,
    MessageCircle,
    Building2,
    Globe,
    Fingerprint
} from 'lucide-react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { PRICING } from '@/lib/constants';
import { useSearchParams } from 'next/navigation';

export function LandingPage() {
  const searchParams = useSearchParams();
  const [showPaymentGuide, setShowPaymentGuide] = useState(false);

  useEffect(() => {
      if (searchParams.get('showGuide') === 'true') {
          setShowPaymentGuide(true);
      }
  }, [searchParams]);

  const animations = {
    fadeIn: { 
        initial: { opacity: 0, y: 30 }, 
        whileInView: { opacity: 1, y: 0 }, 
        viewport: { once: true, margin: "-100px" }, 
        transition: { duration: 0.8, ease: "easeOut" } 
    }
  };

  const floatingGlass = "bg-white/80 dark:bg-black/80 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-2xl rounded-[2.5rem]";

  const installationSteps = [
    { title: 'Fintech Audit', desc: 'We analyze your volume needs and hardware compatibility for the 2026 rollout.', icon: Search },
    { title: 'Node Deployment', desc: 'Engineer-led initialization of your secure business storage and card hub.', icon: HardDrive },
    { title: 'Scale Training', desc: 'On-site training for high-volume POS and Mastercard settlement processing.', icon: BookOpen },
    { title: 'Gateway Handover', desc: 'Your shop goes live with 24/7 priority SRE support active.', icon: Rocket }
  ];

  return (
    <div className="space-y-12 sm:space-y-32 pb-20 overflow-x-hidden">
      
      {/* HERO SECTION */}
      <section className="relative px-6 pt-10 sm:pt-24">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
            <motion.div 
                className="space-y-10 text-center lg:text-left z-10"
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 1 }}
            >
                <div className="space-y-8">
                    <div className="inline-flex items-center gap-2 bg-secondary text-white px-5 py-2 rounded-full shadow-2xl mx-auto lg:mx-0 ring-4 ring-secondary/20">
                        <Zap className="h-4 w-4 fill-white" />
                        <span className="text-[11px] font-black tracking-[0.2em] uppercase">Scale Phase 2.0</span>
                    </div>
                    <h1 className="text-4xl sm:text-5xl lg:text-7xl font-black tracking-tight leading-[1.1]">
                        The Fintech <br /> 
                        <span className="text-secondary">Standard for Kenya.</span>
                    </h1>
                    
                    <p className="text-lg sm:text-xl text-muted-foreground font-medium leading-relaxed max-w-xl mx-auto lg:mx-0 opacity-80">
                        Supplying 350,000+ high-fidelity POS nodes. Integrated Mastercard issuance and agency banking for 256,000+ businesses across East Africa.
                    </p>

                    <div className="flex flex-col sm:flex-row justify-center lg:justify-start gap-5 pt-4">
                        <Button asChild className="h-16 px-12 font-black text-xs uppercase tracking-widest bg-secondary text-white hover:bg-secondary/90 rounded-2xl shadow-[0_20px_40px_rgba(var(--secondary),0.3)] border-none transition-all active:scale-95">
                            <Link href="/signup">Join the Ecosystem</Link>
                        </Button>
                        <Button asChild variant="outline" className="h-16 px-12 font-black text-xs uppercase tracking-widest border-2 border-primary/10 bg-white/50 backdrop-blur-md rounded-2xl shadow-xl text-foreground">
                            <Link href="/solutions/fintech">View Fintech Specs</Link>
                        </Button>
                    </div>
                </div>
            </motion.div>
            
            <motion.div 
                className="relative"
                initial={{ opacity: 0, scale: 0.9, rotate: 2 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{ duration: 1.2, delay: 0.2 }}
            >
                <div className="absolute -inset-20 bg-secondary/20 rounded-full blur-[150px] opacity-30 animate-pulse" />
                <Card className={cn(floatingGlass, "p-10 relative z-10 overflow-hidden ring-4 ring-white/30 shadow-[0_60px_100px_rgba(0,0,0,0.2)]")}>
                    <div className="space-y-12">
                        <div className="flex justify-between items-center">
                            <Globe className="h-10 w-10 text-secondary" />
                            <Badge className="bg-secondary/10 text-secondary font-black text-[10px] px-4 py-1 h-7 border-none">Global Gateway</Badge>
                        </div>
                        <div className="space-y-4">
                            <h3 className="text-3xl font-black uppercase tracking-tighter">Unified Banking Hub</h3>
                            <p className="text-sm font-medium text-muted-foreground leading-relaxed">Processing live Mastercard settlements and mobile-money reconciliations across 256,000 workspace nodes.</p>
                        </div>
                        <div className="grid grid-cols-2 gap-4 pt-4">
                            <div className="p-5 bg-muted/50 rounded-[2rem] border text-center">
                                <p className="text-2xl font-black tracking-tighter">250K+</p>
                                <p className="text-[8px] font-black uppercase tracking-widest opacity-40">Mobile Nodes</p>
                            </div>
                            <div className="p-5 bg-muted/50 rounded-[2rem] border text-center">
                                <p className="text-2xl font-black tracking-tighter">100K+</p>
                                <p className="text-[8px] font-black uppercase tracking-widest opacity-40">Desktop Units</p>
                            </div>
                        </div>
                    </div>
                </Card>
            </motion.div>
        </div>
      </section>

      {/* CORE CAPABILITIES */}
      <section className="px-6 py-12">
        <div className="max-w-7xl mx-auto space-y-20">
            <motion.div className="text-center space-y-6" {...animations.fadeIn}>
                <Badge variant="outline" className="font-black uppercase text-[10px] tracking-[0.3em] px-5 h-8 border-primary/20 bg-white/50 text-primary">Core Capabilities</Badge>
                <h2 className="text-4xl sm:text-6xl font-black tracking-tight leading-none uppercase">Institutional Grade <br /><span className="text-secondary">Fintech Logic.</span></h2>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                {[
                    { title: 'Hardware Supply', desc: 'Massive scale distribution of custom POS tablets and desktops for retail nodes.', icon: Monitor, color: 'bg-blue-600' },
                    { title: 'Payment Gateway', desc: 'Mastercard and M-Pesa integrated directly into your business account balance.', icon: CreditCard, color: 'bg-secondary' },
                    { title: 'Identity Hub', desc: 'Secure biometric and document verification for client onboarding and credit.', icon: Fingerprint, color: 'bg-green-600' }
                ].map((item, i) => (
                    <motion.div 
                        key={i}
                        className={cn(floatingGlass, "p-10 space-y-8 hover:translate-y-[-10px] transition-all group")}
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                    >
                        <div className={cn("p-5 rounded-[1.5rem] w-fit shadow-2xl text-white", item.color)}>
                            <item.icon className="h-8 w-8" />
                        </div>
                        <div className="space-y-3">
                            <h3 className="text-2xl font-black uppercase tracking-tighter">{item.title}</h3>
                            <p className="text-sm text-muted-foreground leading-relaxed font-medium opacity-80">{item.desc}</p>
                        </div>
                        <Button variant="ghost" className="p-0 h-auto font-black uppercase text-[9px] tracking-[0.2em] group-hover:text-secondary transition-colors">
                            Specifications <ArrowRight className="ml-2 h-3 w-3" />
                        </Button>
                    </motion.div>
                ))}
            </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="px-6 py-24">
        <motion.div 
            className={cn(floatingGlass, "max-w-7xl mx-auto p-12 sm:p-32 text-center space-y-12 overflow-hidden border-b-8 border-b-secondary shadow-[0_80px_150px_rgba(0,0,0,0.3)]")}
            {...animations.fadeIn}
        >
             <div className="space-y-6 relative z-10">
                <h2 className="text-4xl sm:text-8xl font-black tracking-tight leading-[0.9] uppercase">
                    Ready to <br /><span className="text-secondary">Scale Your Hub?</span>
                </h2>
                <p className="text-muted-foreground font-medium text-lg sm:text-2xl max-w-2xl mx-auto opacity-80 leading-relaxed">
                    Deploy your secure business node today. Hardware distribution active across all Kenyan counties.
                </p>
            </div>
            
            <div className="flex flex-col sm:flex-row justify-center gap-6 relative z-10">
                <Button asChild size="lg" className="h-20 px-16 font-black tracking-[0.2em] text-xs uppercase shadow-2xl bg-secondary text-white hover:bg-secondary/90 rounded-[2rem] border-none transition-all active:scale-95">
                    <Link href="/signup">Initialize Setup</Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="h-20 px-16 font-black tracking-[0.2em] text-xs uppercase border-2 border-primary/10 bg-white/20 backdrop-blur-md rounded-[2rem] shadow-2xl text-foreground">
                    <Link href="/support/contact">Contact Engineer</Link>
                </Button>
            </div>
        </motion.div>
      </section>

    </div>
  );
}
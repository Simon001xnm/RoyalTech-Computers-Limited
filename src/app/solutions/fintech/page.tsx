'use client';

import React from 'react';
import { MarketingWrapper } from '@/components/marketing/marketing-wrapper';
import { motion } from 'framer-motion';
import { 
    CreditCard, 
    Smartphone, 
    Monitor, 
    ArrowRight, 
    ShieldCheck, 
    Zap, 
    Banknote, 
    Building2, 
    Globe,
    Cpu,
    CheckCircle2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

export default function FintechSolutionPage() {
  const floatingGlass = "bg-white/95 dark:bg-black/95 backdrop-blur-2xl border border-white/30 dark:border-white/10 shadow-[0_30px_70px_rgba(0,0,0,0.15)] rounded-[2.5rem]";

  const highlights = [
    { title: 'POS Hardware Deployment', desc: 'Distribution of 250,000+ Mobile Tablets and 100,000+ Desktop POS units to Kenyan businesses.', icon: Monitor },
    { title: 'Agency Banking', desc: 'Convert your shop into a financial node. Allow deposits, withdrawals, and utility bill payments.', icon: Banknote },
    { title: 'Mastercard Issuance', desc: 'Direct Mastercard payment gateway integration with custom branded business cards.', icon: CreditCard }
  ];

  return (
    <MarketingWrapper>
      <div className="max-w-7xl mx-auto px-6 space-y-24">
        {/* HERO */}
        <section className="pt-20 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <motion.div 
                className="space-y-8"
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
            >
                <div className="inline-flex items-center gap-2 bg-secondary text-white px-4 py-1.5 rounded-full shadow-xl">
                    <Zap className="h-3.5 w-3.5 fill-white" />
                    <span className="text-[10px] font-bold uppercase tracking-widest">Fintech & Banking Ecosystem</span>
                </div>
                <h1 className="text-4xl sm:text-6xl font-bold tracking-tight leading-none">
                    Financial Infrastructure <br />
                    <span className="text-secondary">At Scale.</span>
                </h1>
                
                <div className="p-8 bg-white/10 backdrop-blur-md rounded-[2rem] border border-white/20 shadow-xl max-w-xl mx-auto lg:mx-0 group hover:bg-white/15 transition-all">
                    <p className="text-lg text-muted-foreground font-medium leading-relaxed opacity-90">
                        Bridging the gap between retail and fintech. Empowering 256,000+ businesses with high-fidelity hardware and global payment standards.
                    </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-4">
                    <Button className="h-16 px-10 font-bold uppercase tracking-widest text-[11px] shadow-2xl rounded-2xl bg-secondary hover:bg-secondary/90 text-white border-none">Become a Partner</Button>
                    <Button variant="outline" className="h-16 px-10 font-bold uppercase tracking-widest text-[11px] border-2 rounded-2xl bg-white/90 backdrop-blur-sm shadow-lg">Order Hardware</Button>
                </div>
            </motion.div>
            
            <motion.div 
                className="relative"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, delay: 0.2 }}
            >
                <Card className={cn(floatingGlass, "p-8 space-y-8 shadow-[0_50px_100px_rgba(0,0,0,0.2)]")}>
                    <div className="grid grid-cols-2 gap-6">
                        <div className="p-6 bg-secondary/5 rounded-3xl border border-secondary/10 text-center space-y-2">
                            <p className="text-3xl font-black text-secondary tracking-tighter">250K</p>
                            <p className="text-[10px] font-bold uppercase tracking-widest opacity-40">Mobile Tablets</p>
                        </div>
                        <div className="p-6 bg-secondary/5 rounded-3xl border border-secondary/10 text-center space-y-2">
                            <p className="text-3xl font-black text-secondary tracking-tighter">100K</p>
                            <p className="text-[10px] font-bold uppercase tracking-widest opacity-40">Desktop Units</p>
                        </div>
                    </div>
                    <div className="p-6 bg-black text-white rounded-3xl space-y-4 shadow-xl">
                        <div className="flex justify-between items-start">
                            <Cpu className="h-10 w-10 text-secondary" />
                            <Badge className="bg-secondary text-white font-black text-[9px] uppercase border-none">Secured Node</Badge>
                        </div>
                        <div className="space-y-1">
                            <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40">Integrated Gateway</p>
                            <h3 className="text-xl font-bold uppercase tracking-tighter">Mastercard Issuance Hub</h3>
                        </div>
                    </div>
                </Card>
            </motion.div>
        </section>

        {/* HIGHLIGHTS */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-20">
            {highlights.map((item, i) => (
                <motion.div 
                    key={i}
                    className={cn(floatingGlass, "p-8 space-y-6 group hover:-translate-y-2 transition-all")}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                >
                    <div className="bg-secondary/10 p-4 rounded-2xl w-fit group-hover:bg-secondary group-hover:text-white transition-colors duration-500 shadow-inner">
                        <item.icon className="h-6 w-6" />
                    </div>
                    <h3 className="text-xl font-bold uppercase tracking-tight">{item.title}</h3>
                    <p className="text-sm text-muted-foreground font-medium leading-relaxed opacity-90">{item.desc}</p>
                    <Button variant="ghost" className="p-0 h-auto font-black uppercase text-[9px] tracking-widest group-hover:gap-2 transition-all">Learn More <ArrowRight className="ml-1 h-3 w-3" /></Button>
                </motion.div>
            ))}
        </section>

        {/* INFRASTRUCTURE STRIP */}
        <section className="px-6 py-12">
            <div className="max-w-7xl mx-auto p-12 bg-primary text-white rounded-[3rem] shadow-2xl relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 bg-[url('https://picsum.photos/seed/tech/1200/400')] bg-cover" />
                <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                    <div className="space-y-6">
                        <h2 className="text-3xl sm:text-5xl font-bold tracking-tighter leading-none uppercase">Banking Standard <br /><span className="text-secondary">Infrastructure.</span></h2>
                        <p className="text-white/60 font-medium text-sm leading-relaxed max-w-md">Our systems are built on multi-tenant isolation logic, ensuring institutional grade security for every transaction.</p>
                        <div className="flex flex-wrap gap-4">
                            <div className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-secondary" /><span className="text-[10px] font-bold uppercase tracking-widest">PCI-DSS Compliant</span></div>
                            <div className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-secondary" /><span className="text-[10px] font-bold uppercase tracking-widest">CBK Approved Logic</span></div>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        {[
                            { label: 'Uptime', val: '99.99%' },
                            { label: 'Latency', val: '< 45ms' },
                            { label: 'Encryption', val: 'AES-256' },
                            { label: 'Silos', val: '256K+' }
                        ].map(stat => (
                            <div key={stat.label} className="p-6 bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 text-center">
                                <p className="text-[9px] font-black uppercase text-secondary tracking-widest mb-1">{stat.label}</p>
                                <p className="text-2xl font-black">{stat.val}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
      </div>
    </MarketingWrapper>
  );
}
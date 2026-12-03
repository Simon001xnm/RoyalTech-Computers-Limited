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
    Scissors,
    Wine,
    Search,
    HardDrive,
    BookOpen,
    Rocket,
    TriangleAlert,
    CheckCircle,
    Mail,
    MessageCircle
} from 'lucide-react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import placeholderImages from '@/app/lib/placeholder-images.json';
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

  const floatingGlass = "bg-white/70 dark:bg-black/70 backdrop-blur-xl border border-white/20 dark:border-white/10 shadow-2xl rounded-[2.5rem]";

  const installationSteps = [
    { title: 'System Audit', desc: 'We analyze your current shop workflows and hardware compatibility.', icon: Search },
    { title: 'Cloud Deployment', desc: 'Our engineering team initializes your secure business storage and account.', icon: HardDrive },
    { title: 'On-site Training', desc: 'We provide hands-on training for your staff on POS and inventory.', icon: BookOpen },
    { title: 'Live Handover', desc: 'Your shop goes live with 24/7 priority support active.', icon: Rocket }
  ];

  return (
    <div className="space-y-12 sm:space-y-24 pb-20">
      
      {/* HERO SECTION */}
      <section className="relative px-6 pt-10 sm:pt-20">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <motion.div 
                className="space-y-8 text-center lg:text-left z-10"
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 1 }}
            >
                <div className={cn(floatingGlass, "p-8 sm:p-12 space-y-8")}>
                    <div className="inline-flex items-center gap-2 bg-[#eab308] text-black px-4 py-2 rounded-full shadow-2xl mx-auto lg:mx-0 ring-4 ring-[#eab308]/20">
                        <Sparkles className="h-4 w-4 fill-black" />
                        <span className="text-[11px] font-bold tracking-widest uppercase">Business System in Kenya</span>
                    </div>
                    <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-tight text-shadow-md">
                        Business Management <br /> 
                        <span className="text-[#eab308]">Simplified for Kenya.</span>
                    </h1>
                    
                    <div className="p-6 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 shadow-xl max-w-xl mx-auto lg:mx-0 group hover:bg-white/15 transition-all">
                        <p className="text-base sm:text-lg text-foreground font-medium leading-relaxed opacity-90 text-shadow-sm">
                            Stop losing money to stock shrinkage and manual errors. Shop Manager is the premium management system engineered for retailers in Nairobi and beyond.
                        </p>
                    </div>

                    <div className="flex flex-col sm:flex-row justify-center lg:justify-start gap-4 pt-4">
                        <Button asChild className="h-14 px-10 font-bold text-base bg-[#eab308] text-black hover:bg-[#d9a307] rounded-2xl shadow-2xl border-none">
                            <Link href="/signup">Start Free Trial</Link>
                        </Button>
                        <Button asChild variant="outline" className="h-14 px-10 font-bold text-base border-2 border-white/30 bg-white/10 backdrop-blur-md rounded-2xl shadow-xl text-foreground">
                            <Link href="/support/contact">Request Demo</Link>
                        </Button>
                    </div>
                </div>
            </motion.div>
            
            <motion.div 
                className="relative"
                initial={{ opacity: 0, scale: 0.8, rotate: -5 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{ duration: 1.2, delay: 0.2, ease: "backOut" }}
            >
                <div className="absolute -inset-10 bg-[#eab308]/30 rounded-full blur-[120px] opacity-50 animate-pulse" />
                <Card className={cn(floatingGlass, "p-4 relative z-10 overflow-hidden ring-2 ring-white/30 group shadow-2xl")}>
                    <img 
                      src={placeholderImages.branding.hero_pos.url} 
                      alt="Modern Business Hardware in Kenya" 
                      className="rounded-[2rem] w-full h-auto object-cover aspect-[4/3]"
                    />
                </Card>
            </motion.div>
        </div>
      </section>

      {/* PRICING SECTION */}
      <section id="pricing" className="px-6 py-12">
        <div className="max-w-7xl mx-auto space-y-16">
            <motion.div className="flex justify-center" {...animations.fadeIn}>
                <div className={cn(floatingGlass, "p-10 text-center space-y-4 max-w-3xl")}>
                    <Badge variant="outline" className="font-bold uppercase text-[10px] tracking-widest px-4 h-7 border-primary/20 bg-white/50 text-primary">Subscription Packages</Badge>
                    <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-shadow-md">Choose Your Plan</h2>
                    <p className="text-muted-foreground font-medium max-w-2xl mx-auto opacity-80">Simple, transparent investment for a lifetime of stable operations.</p>
                </div>
            </motion.div>

            <AnimatePresence mode="wait">
                {!showPaymentGuide ? (
                    <motion.div 
                        key="plans"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        className="grid grid-cols-1 md:grid-cols-3 gap-8"
                    >
                        {PRICING.PLANS.map((plan, i) => (
                            <div 
                                key={plan.id}
                                className={cn(
                                    floatingGlass, 
                                    "p-8 sm:p-12 relative group hover:-translate-y-2 transition-all",
                                    i === 2 ? "border-t-8 border-t-[#eab308]" : "border-t-8 border-t-primary/20"
                                )}
                            >
                                <div className="space-y-6">
                                    <div className="space-y-2">
                                        <h3 className="text-xl font-black uppercase tracking-tighter">{plan.name}</h3>
                                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Valid for {plan.duration}</p>
                                    </div>

                                    <div className="flex items-end gap-1">
                                        <span className="text-4xl font-black tracking-tighter">KES {plan.price.toLocaleString()}</span>
                                        <span className="text-[10px] font-bold uppercase opacity-40 mb-1.5">/ Sub</span>
                                    </div>

                                    <div className="space-y-4 pt-4 border-t border-black/5">
                                        {[
                                            'Full POS Access',
                                            'Inventory & Stock Logs',
                                            'M-Pesa Integration',
                                            'Digital Receipts',
                                            'Priority Support'
                                        ].map(f => (
                                            <div key={f} className="flex items-center gap-3">
                                                <div className="bg-green-500/10 p-1 rounded-full"><CircleCheckBig className="h-3 w-3 text-green-600" /></div>
                                                <span className="text-[10px] font-bold uppercase tracking-tight opacity-70">{f}</span>
                                            </div>
                                        ))}
                                    </div>

                                    <Button 
                                        onClick={() => setShowPaymentGuide(true)}
                                        className={cn(
                                            "w-full h-12 text-[10px] font-black uppercase tracking-widest rounded-2xl shadow-xl",
                                            i === 2 ? "bg-[#eab308] text-black hover:bg-[#d9a307]" : "bg-primary text-white"
                                        )}
                                    >
                                        Activate Account
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </motion.div>
                ) : (
                    <motion.div 
                        key="guide"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className={cn(floatingGlass, "max-w-4xl mx-auto p-8 sm:p-16 space-y-12 shadow-[0_40px_100px_rgba(0,0,0,0.4)]")}
                    >
                        <div className="text-center space-y-4">
                            <div className="bg-green-500/10 p-5 rounded-full w-fit mx-auto mb-4 ring-8 ring-green-500/5">
                                <Smartphone className="h-12 w-12 text-green-600" />
                            </div>
                            <h2 className="text-3xl sm:text-4xl font-black uppercase tracking-tighter">Settlement Instructions</h2>
                            <p className="text-muted-foreground text-sm font-medium">Follow these steps to activate your account instantly.</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                            <div className="space-y-8">
                                <div className="space-y-4">
                                    <div className="flex items-center gap-3">
                                        <div className="bg-primary text-white w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black">1</div>
                                        <p className="text-[11px] font-black uppercase tracking-widest opacity-40 text-foreground">Mobile Payment</p>
                                    </div>
                                    <div className="p-8 bg-white/5 border-2 border-black/10 rounded-[2rem] space-y-6 shadow-inner relative overflow-hidden">
                                        <div className="absolute top-0 right-0 p-4 opacity-5"><Smartphone className="h-20 w-20" /></div>
                                        <div className="space-y-1 relative z-10">
                                            <p className="text-xs font-bold uppercase opacity-60">M-Pesa Buy Goods</p>
                                            <p className="text-5xl font-black tracking-tighter text-green-600">8560576</p>
                                        </div>
                                        <div className="pt-4 border-t border-black/10">
                                            <p className="text-[11px] font-bold text-muted-foreground leading-relaxed uppercase">
                                                Enter the amount for your plan. Keep the M-Pesa confirmation message.
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="p-6 bg-red-50 border-2 border-dashed border-red-200 rounded-[2rem] text-center">
                                    <TriangleAlert className="h-6 w-6 text-red-600 mx-auto mb-2" />
                                    <p className="text-[10px] font-black uppercase text-red-700 tracking-tighter">WE DON'T ACCEPT CHEQUE SETTLEMENTS</p>
                                </div>
                            </div>

                            <div className="space-y-8">
                                <div className="space-y-4">
                                    <div className="flex items-center gap-3">
                                        <div className="bg-primary text-white w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black">2</div>
                                        <p className="text-[11px] font-black uppercase tracking-widest opacity-40 text-foreground">Activation Support</p>
                                    </div>
                                    <div className="p-8 bg-primary text-white rounded-[2rem] space-y-8 shadow-2xl relative overflow-hidden ring-4 ring-primary/10">
                                        <Rocket className="h-24 w-24 absolute -right-6 -bottom-6 opacity-10" />
                                        <div className="space-y-3 relative z-10">
                                            <p className="text-sm font-black uppercase tracking-tight">Share Your Confirmation</p>
                                            <p className="text-[11px] opacity-80 leading-relaxed font-medium">
                                                Share your M-Pesa message and Shop Name with our activation desk for instant clearance.
                                            </p>
                                        </div>
                                        
                                        <div className="space-y-3 relative z-10 pt-4">
                                            <Button asChild className="w-full h-12 bg-green-500 hover:bg-green-600 text-white font-black uppercase text-[10px] rounded-xl shadow-xl border-none">
                                                <Link href="https://wa.me/254758673616" target="_blank">
                                                    <MessageCircle className="mr-2 h-4 w-4 fill-white" /> WhatsApp Support
                                                </Link>
                                            </Button>
                                            <Button asChild variant="outline" className="w-full h-12 bg-white/10 border-white/20 hover:bg-white/20 text-white font-black uppercase text-[10px] rounded-xl">
                                                <Link href="mailto:info@simonstyles.co.ke">
                                                    <Mail className="mr-2 h-4 w-4" /> Email Confirmation
                                                </Link>
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                                <Button variant="ghost" onClick={() => setShowPaymentGuide(false)} className="w-full font-black uppercase text-[10px] tracking-widest text-muted-foreground hover:text-primary">
                                    Back to Plans
                                </Button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
      </section>

      {/* INSTALLATION STEPS */}
      <section id="installation" className="px-6 py-12">
        <div className="max-w-7xl mx-auto space-y-16">
            <motion.div className="flex justify-center" {...animations.fadeIn}>
                <div className={cn(floatingGlass, "p-10 text-center space-y-4 max-w-3xl")}>
                    <Badge className="bg-primary text-white font-bold text-[9px] px-4 h-7 tracking-widest uppercase">The Process</Badge>
                    <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-shadow-md">How We Install Your System</h2>
                    <p className="text-muted-foreground font-medium max-w-2xl mx-auto opacity-80">Our engineering team handles everything from deployment to staff training.</p>
                </div>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                {installationSteps.map((step, i) => (
                    <motion.div 
                        key={i}
                        className={cn(floatingGlass, "p-8 space-y-6 relative overflow-hidden group")}
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: i * 0.1 }}
                    >
                        <div className="absolute -right-4 -top-4 text-8xl font-black text-primary/5 select-none">{i + 1}</div>
                        <div className="bg-primary/5 p-4 rounded-2xl w-fit group-hover:bg-primary group-hover:text-white transition-all">
                            <step.icon className="h-6 w-6" />
                        </div>
                        <div className="space-y-2 relative z-10">
                            <h3 className="text-xl font-bold uppercase tracking-tight">{step.title}</h3>
                            <p className="text-sm text-muted-foreground leading-relaxed font-medium opacity-80">{step.desc}</p>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
      </section>

      {/* INDUSTRIES GRID */}
      <section id="industries" className="px-6 py-12">
        <div className="max-w-7xl mx-auto space-y-16">
            <motion.div className="flex justify-center" {...animations.fadeIn}>
                <div className={cn(floatingGlass, "p-10 text-center space-y-4 max-w-3xl")}>
                    <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-shadow-md">Solutions for Every Business</h2>
                    <p className="text-muted-foreground font-medium max-w-2xl mx-auto opacity-80">From boutiques to restaurants, we tailor the management experience to your model.</p>
                </div>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                {[
                    { title: 'Restaurants & Bars', desc: 'Kitchen displays, table tracking, and M-Pesa checkout.', icon: Utensils, color: 'bg-orange-500' },
                    { title: 'Retail & Hardware', desc: 'Barcode scanning, bulk inventory imports, and category management.', icon: Package, color: 'bg-blue-600' },
                    { title: 'Salons & Spas', desc: 'Service menus, staff commission tracking, and customer visit history.', icon: Scissors, color: 'bg-purple-600' },
                    { title: 'Liquor Stores', desc: 'Fast inventory counts, cash controls, and strict employee permissions.', icon: Wine, color: 'bg-red-600' }
                ].map((item, i) => (
                    <motion.div 
                        key={i}
                        className={cn(floatingGlass, "p-8 space-y-6 hover:translate-y-[-10px] transition-all group shadow-2xl")}
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: i * 0.1 }}
                    >
                        <div className={cn("p-4 rounded-2xl w-fit shadow-xl text-white", item.color)}>
                            <item.icon className="h-6 w-6 drop-shadow-md" />
                        </div>
                        <div className="space-y-2">
                            <h3 className="text-xl font-bold uppercase tracking-tight text-shadow-sm">{item.title}</h3>
                            <p className="text-sm text-muted-foreground leading-relaxed font-medium opacity-80">{item.desc}</p>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="px-6 py-24">
        <motion.div 
            className={cn(floatingGlass, "max-w-7xl mx-auto p-12 sm:p-24 text-center space-y-12 overflow-hidden border-b-8 border-b-[#eab308] shadow-2xl")}
            {...animations.fadeIn}
        >
             <div className="space-y-6">
                <h2 className="text-4xl sm:text-7xl font-bold tracking-tight leading-tight text-shadow-md">
                    Ready to <span className="text-[#eab308]">Optimize Your Shop?</span>
                </h2>
                <p className="text-muted-foreground font-medium text-lg sm:text-xl max-w-2xl mx-auto opacity-90 drop-shadow-sm">
                    Take the first step toward a more stable, error-free Kenyan business today.
                </p>
            </div>
            
            <div className="flex flex-col sm:flex-row justify-center gap-6">
                <Button asChild size="lg" className="h-20 px-12 font-bold tracking-widest text-sm shadow-2xl bg-[#eab308] text-black hover:bg-[#d9a307] rounded-3xl border-none">
                    <Link href="/signup">Setup My Shop</Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="h-20 px-12 font-bold tracking-widest text-sm border-2 border-white/30 bg-white/10 backdrop-blur-md rounded-3xl shadow-2xl text-foreground">
                    <Link href="/support/contact">Talk to an Expert</Link>
                </Button>
            </div>
        </motion.div>
      </section>

    </div>
  );
}

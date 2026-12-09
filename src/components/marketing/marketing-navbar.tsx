'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Building2, ArrowRight, LayoutDashboard, Menu } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useUser } from '@/firebase';
import { motion } from 'framer-motion';
import { PwaInstallButton } from '@/components/layout/pwa-install-button';

export function MarketingNavbar() {
  const { user } = useUser();

  const navLinks = [
    { name: 'Solutions', href: '/solutions' },
    { name: 'Work', href: '/#work' },
    { name: 'Services', href: '/solutions/services' },
    { name: 'Process', href: '/#process' },
    { name: 'Resources', href: '/resources/docs' },
    { name: 'Support', href: '/support/contact' },
    { name: 'About', href: '/company/about' },
  ];

  return (
    <div className="fixed top-0 w-full z-50 px-4 sm:px-6 py-4 sm:py-6">
        <motion.nav 
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="max-w-7xl mx-auto h-16 sm:h-20 flex items-center justify-between px-4 sm:px-8 rounded-2xl sm:rounded-full border border-black/5 bg-white/80 backdrop-blur-xl shadow-lg"
        >
            <Link href="/" className="flex items-center gap-2 group shrink-0">
                <div className="w-8 h-8 sm:w-10 sm:h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg transition-transform group-hover:scale-105">
                    <Building2 className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                </div>
                <span className="font-black text-sm sm:text-xl tracking-tighter text-foreground uppercase hidden xs:inline">Business Hub</span>
            </Link>
            
            <div className="hidden lg:flex items-center gap-6 xl:gap-8">
                {navLinks.map((link) => (
                    <Link 
                        key={link.name} 
                        href={link.href} 
                        className="text-[10px] xl:text-[11px] font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors whitespace-nowrap"
                    >
                        {link.name}
                    </Link>
                ))}
            </div>
            
            <div className="flex items-center gap-2 sm:gap-4">
                <PwaInstallButton variant="outline" className="hidden sm:flex border-primary/20 text-primary hover:bg-primary hover:text-white" />
                
                {user ? (
                    <Button asChild className="h-10 sm:h-12 px-5 sm:px-8 rounded-xl sm:rounded-full bg-primary text-white font-black uppercase text-[10px] tracking-widest shadow-xl hover:bg-primary/90 transition-all active:scale-95">
                        <Link href="/">
                            Enter Hub
                            <LayoutDashboard className="ml-2 h-4 w-4" />
                        </Link>
                    </Button>
                ) : (
                    <>
                        <Button variant="ghost" asChild className="hidden sm:flex font-black uppercase text-[10px] tracking-widest h-12 px-6 rounded-full">
                            <Link href="/login">Login</Link>
                        </Button>
                        <Button asChild className="h-10 sm:h-12 px-6 sm:px-10 rounded-xl sm:rounded-full bg-primary text-white font-black uppercase text-[10px] tracking-widest shadow-xl hover:bg-primary/90 transition-all active:scale-95">
                            <Link href="/signup">
                                Get Started
                                <ArrowRight className="ml-2 h-4 w-4" />
                            </Link>
                        </Button>
                    </>
                )}
            </div>
        </motion.nav>
    </div>
  );
}

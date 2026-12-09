
'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

interface MarketingNavbarProps {
    isDark: boolean;
    onToggleTheme: () => void;
}

export function MarketingNavbar({ isDark }: MarketingNavbarProps) {
  const navLinks = [
    { name: 'Work', href: '/#work' },
    { name: 'Services', href: '/solutions' },
    { name: 'Process', href: '/#process' },
    { name: 'About', href: '/company/about' },
    { name: 'Blog', href: '/resources/blog' },
  ];

  return (
    <div className="fixed top-0 w-full z-50 px-6 py-6">
        <motion.nav 
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="max-w-7xl mx-auto h-16 flex items-center justify-between px-6 rounded-full border border-black/5 bg-white/70 backdrop-blur-xl shadow-sm"
        >
            <Link href="/" className="flex items-center gap-2 group">
                <div className="w-8 h-8 bg-[#3f48cc] rounded-lg flex items-center justify-center rotate-3 group-hover:rotate-0 transition-transform">
                    <div className="w-4 h-4 border-2 border-white rounded-sm" />
                </div>
                <span className="font-black text-lg tracking-tighter text-black">Patchwork Labs</span>
            </Link>
            
            <div className="hidden md:flex items-center gap-8">
                {navLinks.map((link) => (
                    <Link 
                        key={link.name} 
                        href={link.href} 
                        className="text-[13px] font-medium text-gray-600 hover:text-black transition-colors"
                    >
                        {link.name}
                    </Link>
                ))}
            </div>
            
            <div className="flex items-center gap-3">
                <Button variant="outline" className="hidden sm:flex rounded-full px-6 h-10 border-gray-200 text-gray-700 font-bold text-xs">
                    Contact
                </Button>
                <Button asChild className="rounded-full px-6 h-10 bg-[#3f48cc] text-white hover:bg-[#353da6] font-bold text-xs gap-2 group">
                    <Link href="/signup">
                        Start a project
                        <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                </Button>
            </div>
        </motion.nav>
    </div>
  );
}

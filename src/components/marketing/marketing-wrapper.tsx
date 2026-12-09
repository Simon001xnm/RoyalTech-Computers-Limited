'use client';

import React, { useState, useEffect } from 'react';
import { MarketingNavbar } from './marketing-navbar';
import { MarketingFooter } from './marketing-footer';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

interface MarketingWrapperProps {
  children: React.ReactNode;
}

/**
 * @fileOverview Fintech Optimized Marketing Wrapper
 * Removed image backgrounds in favor of block colors and mesh gradients.
 */
export function MarketingWrapper({ children }: MarketingWrapperProps) {
  const [isDark, setIsDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem('marketing_theme');
    if (savedTheme === 'dark') {
      setIsDark(true);
    }
    setMounted(true);
  }, []);

  const toggleTheme = () => {
    const newTheme = !isDark;
    setIsDark(newTheme);
    localStorage.setItem('marketing_theme', newTheme ? 'dark' : 'light');
  };

  if (!mounted) return null;

  return (
    <div className={cn(
        "min-h-screen relative transition-colors duration-700 selection:bg-secondary selection:text-white",
        isDark ? "bg-[#05070a] text-white dark" : "bg-[#f8fafc] text-black"
    )}>
      {/* PERSISTENT FINTECH GRADIENT LAYER */}
      <div className="fixed inset-0 z-0 bg-mesh pointer-events-none" />

      {/* FLOATING CONTENT LAYER */}
      <div className="relative z-10 flex flex-col min-h-screen">
        <MarketingNavbar isDark={isDark} onToggleTheme={toggleTheme} />
        <main className="flex-grow pt-24 pb-20">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1 }}
          >
            {children}
          </motion.div>
        </main>
        <MarketingFooter isDark={isDark} />
      </div>
    </div>
  );
}
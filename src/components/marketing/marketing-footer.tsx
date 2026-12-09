'use client';

import React from 'react';
import { Building2, Mail, Linkedin, Github, Twitter, Phone } from 'lucide-react';
import Link from 'next/link';

export function MarketingFooter() {
  return (
    <footer className="bg-white border-t border-gray-100 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 py-24 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 lg:gap-8">
        <div className="col-span-1 lg:col-span-2 space-y-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shadow-lg">
                <Building2 className="h-5 w-5 text-white" />
            </div>
            <span className="font-black text-xl tracking-tighter text-black uppercase">Business Hub</span>
          </div>
          <p className="text-sm text-gray-500 font-medium max-w-[240px] leading-relaxed">
            The #1 Business Management System for Kenyan SMEs. Empowering thousands of organizations with cloud logic.
          </p>
        </div>

        <div className="space-y-4">
          <h5 className="font-black uppercase tracking-widest text-[11px] text-gray-400">Company</h5>
          <ul className="space-y-3 text-sm text-gray-600 font-medium">
            <li><Link href="/company/about" className="hover:text-primary transition-colors">About Us</Link></li>
            <li><Link href="/solutions" className="hover:text-primary transition-colors">Our Work</Link></li>
            <li><Link href="/resources/blog" className="hover:text-primary transition-colors">Platform Blog</Link></li>
            <li><Link href="/signup" className="hover:text-primary transition-colors">Start Trials</Link></li>
          </ul>
        </div>

        <div className="space-y-4">
          <h5 className="font-black uppercase tracking-widest text-[11px] text-gray-400">Products</h5>
          <ul className="space-y-3 text-sm text-gray-600 font-medium">
            <li><Link href="/solutions/retail" className="hover:text-primary transition-colors">POS Systems</Link></li>
            <li><Link href="/solutions/accounting" className="hover:text-primary transition-colors">Cloud Audit</Link></li>
            <li><Link href="/solutions/crm" className="hover:text-primary transition-colors">Client CRM</Link></li>
            <li><Link href="/solutions/fintech" className="hover:text-primary transition-colors">Banking Node</Link></li>
          </ul>
        </div>

        <div className="space-y-4">
          <h5 className="font-black uppercase tracking-widest text-[11px] text-gray-400">Support</h5>
          <ul className="space-y-3 text-sm text-gray-600 font-medium">
            <li><Link href="/resources/docs" className="hover:text-primary transition-colors">System Guides</Link></li>
            <li><Link href="/support/contact" className="hover:text-primary transition-colors">Help Center</Link></li>
            <li><Link href="/support/status" className="hover:text-primary transition-colors">Network Status</Link></li>
            <li><Link href="/legal/terms" className="hover:text-primary transition-colors">License Agreement</Link></li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 pb-24 pt-8 border-t border-gray-100 flex flex-col md:flex-row justify-between items-center gap-8">
        <div className="flex flex-col md:flex-row items-center gap-2 md:gap-8 order-2 md:order-1 text-center md:text-left">
            <div className="space-y-1">
                <p className="text-[11px] text-gray-400 font-bold uppercase tracking-wider">
                  © {new Date().getFullYear()} Business Hub. All rights reserved.
                </p>
                <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-6 text-[10px] text-muted-foreground font-black uppercase tracking-widest">
                    <a href="mailto:info@businesshub.co.ke" className="flex items-center gap-1.5 hover:text-primary transition-colors">
                        <Mail className="h-3 w-3" /> info@businesshub.co.ke
                    </a>
                    <a href="tel:+254758673616" className="flex items-center gap-1.5 hover:text-primary transition-colors">
                        <Phone className="h-3 w-3" /> +254 758 673 616
                    </a>
                </div>
            </div>
            <div className="flex gap-6 text-[11px] text-gray-400 font-bold uppercase tracking-wider">
                <Link href="/legal/privacy" className="hover:text-black transition-colors">Privacy</Link>
                <Link href="/legal/terms" className="hover:text-black transition-colors">Terms</Link>
                <Link href="/legal/terms" className="hover:text-black transition-colors">Cookies</Link>
            </div>
        </div>

        <div className="flex items-center gap-6 order-1 md:order-2">
            <div className="w-[60px] h-[60px] rounded-xl overflow-hidden rotate-180 border-2 border-black/5 shadow-xl bg-black">
                <video 
                    autoPlay 
                    loop 
                    muted 
                    playsInline 
                    className="w-full h-full object-cover"
                >
                    <source src="/From Klickpin.com- 1052786850392130001-pin-id-1052786850392130001.mp4" type="video/mp4" />
                </video>
            </div>
            
            <Link href="mailto:info@businesshub.co.ke" className="text-gray-400 hover:text-primary transition-colors">
                <Mail className="h-5 w-5" />
            </Link>
            <Link href="/" className="text-gray-400 hover:text-primary transition-colors">
                <Linkedin className="h-5 w-5" />
            </Link>
            <Link href="/" className="text-gray-400 hover:text-primary transition-colors">
                <Github className="h-5 w-5" />
            </Link>
            <Link href="/" className="text-gray-400 hover:text-primary transition-colors">
                <Twitter className="h-5 w-5" />
            </Link>
        </div>
      </div>
    </footer>
  );
}
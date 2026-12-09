'use client';

import React from 'react';
import { Building2, Mail, Linkedin, Github, Twitter } from 'lucide-react';
import Link from 'next/link';

export function MarketingFooter() {
  const slices = ['left', 'center', 'right'];
  
  return (
    <footer className="bg-white border-t border-gray-100 overflow-hidden">
      {/* VISUAL MARQUEE SECTION */}
      <div className="pt-20 space-y-20">
        <div className="relative flex overflow-x-hidden">
            <div className="py-12 animate-marquee whitespace-nowrap flex gap-6">
                {[...Array(2)].map((_, i) => (
                    <React.Fragment key={i}>
                        {slices.map((slice) => (
                            <div key={slice} className="w-[300px] h-[200px] sm:w-[450px] sm:h-[300px] rounded-[2rem] overflow-hidden border border-black/5 shadow-2xl shrink-0 group">
                                <img 
                                    src="/f684c920f1ca4c4e6415870ace1cd5f5.jpg" 
                                    alt="Silo slice" 
                                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                    style={{ objectPosition: slice }}
                                />
                            </div>
                        ))}
                    </React.Fragment>
                ))}
            </div>
        </div>

        {/* LOOPING VIDEO SECTION */}
        <div className="max-w-7xl mx-auto px-6">
            <div className="aspect-[21/9] w-full bg-black rounded-[3rem] overflow-hidden shadow-[0_50px_100px_rgba(0,0,0,0.4)] relative border-4 border-white/10 ring-1 ring-black/5">
                <video 
                    autoPlay 
                    loop 
                    muted 
                    playsInline 
                    className="w-full h-full object-cover opacity-90"
                >
                    <source src="/From Klickpin.com- 1052786850392130001-pin-id-1052786850392130001.mp4" type="video/mp4" />
                </video>
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />
                <div className="absolute bottom-8 left-8 sm:bottom-12 sm:left-12 space-y-2">
                    <p className="text-[10px] font-black uppercase tracking-[0.4em] text-white/40">Visual Identity</p>
                    <h4 className="text-xl sm:text-3xl font-black text-white uppercase tracking-tighter">Connected Ecosystem</h4>
                </div>
            </div>
        </div>
      </div>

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
            <p className="text-[11px] text-gray-400 font-bold uppercase tracking-wider">
              © 2024 Business Hub. All rights reserved.
            </p>
            <div className="flex gap-6 text-[11px] text-gray-400 font-bold uppercase tracking-wider">
                <Link href="/legal/privacy" className="hover:text-black transition-colors">Privacy</Link>
                <Link href="/legal/terms" className="hover:text-black transition-colors">Terms</Link>
                <Link href="/legal/terms" className="hover:text-black transition-colors">Cookies</Link>
            </div>
        </div>

        <div className="flex items-center gap-6 order-1 md:order-2">
            <Link href="mailto:hello@businesshub.co.ke" className="text-gray-400 hover:text-primary transition-colors">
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
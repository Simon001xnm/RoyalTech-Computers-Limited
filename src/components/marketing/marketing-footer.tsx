
'use client';

import React from 'react';
import { Zap, Mail, Linkedin, Github, Twitter } from 'lucide-react';
import Link from 'next/link';

export function MarketingFooter() {
  return (
    <footer className="py-24 px-6 bg-white border-t border-gray-100">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 lg:gap-8">
        <div className="col-span-1 lg:col-span-2 space-y-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[#3f48cc] rounded-lg flex items-center justify-center">
                <div className="w-4 h-4 border-2 border-white rounded-sm" />
            </div>
            <span className="font-black text-xl tracking-tighter text-black uppercase">Patchwork Labs</span>
          </div>
          <p className="text-sm text-gray-500 font-medium max-w-[240px] leading-relaxed">
            Software and SaaS development studio.
          </p>
        </div>

        <div className="space-y-4">
          <h5 className="font-black uppercase tracking-widest text-[11px] text-gray-400">Company</h5>
          <ul className="space-y-3 text-sm text-gray-600 font-medium">
            <li><Link href="/company/about" className="hover:text-[#3f48cc] transition-colors">About</Link></li>
            <li><Link href="/#work" className="hover:text-[#3f48cc] transition-colors">Work</Link></li>
            <li><Link href="/resources/blog" className="hover:text-[#3f48cc] transition-colors">Blog</Link></li>
            <li><Link href="/signup" className="hover:text-[#3f48cc] transition-colors">Careers</Link></li>
          </ul>
        </div>

        <div className="space-y-4">
          <h5 className="font-black uppercase tracking-widest text-[11px] text-gray-400">Services</h5>
          <ul className="space-y-3 text-sm text-gray-600 font-medium">
            <li><Link href="/solutions/retail" className="hover:text-[#3f48cc] transition-colors">Product development</Link></li>
            <li><Link href="/solutions/accounting" className="hover:text-[#3f48cc] transition-colors">Product strategy</Link></li>
            <li><Link href="/solutions/services" className="hover:text-[#3f48cc] transition-colors">Design (UX/UI)</Link></li>
            <li><Link href="/solutions/fintech" className="hover:text-[#3f48cc] transition-colors">SaaS development</Link></li>
          </ul>
        </div>

        <div className="space-y-4">
          <h5 className="font-black uppercase tracking-widest text-[11px] text-gray-400">Resources</h5>
          <ul className="space-y-3 text-sm text-gray-600 font-medium">
            <li><Link href="/#process" className="hover:text-[#3f48cc] transition-colors">Process</Link></li>
            <li><Link href="/resources/docs" className="hover:text-[#3f48cc] transition-colors">Guides</Link></li>
            <li><Link href="/support/contact" className="hover:text-[#3f48cc] transition-colors">Support</Link></li>
            <li><Link href="/support/contact" className="hover:text-[#3f48cc] transition-colors">Contact</Link></li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto mt-24 pt-8 border-t border-gray-100 flex flex-col md:flex-row justify-between items-center gap-8">
        <div className="flex flex-col md:flex-row items-center gap-2 md:gap-8 order-2 md:order-1">
            <p className="text-[11px] text-gray-400 font-bold uppercase tracking-wider">
              © 2024 Patchwork Labs. All rights reserved.
            </p>
            <div className="flex gap-6 text-[11px] text-gray-400 font-bold uppercase tracking-wider">
                <Link href="/legal/privacy" className="hover:text-black transition-colors">Privacy</Link>
                <Link href="/legal/terms" className="hover:text-black transition-colors">Terms</Link>
                <Link href="/legal/terms" className="hover:text-black transition-colors">Cookies</Link>
            </div>
        </div>

        <div className="flex items-center gap-6 order-1 md:order-2">
            <Link href="mailto:hello@patchworklabs.com" className="text-gray-400 hover:text-[#3f48cc] transition-colors">
                <Mail className="h-5 w-5" />
            </Link>
            <Link href="/" className="text-gray-400 hover:text-[#3f48cc] transition-colors">
                <Linkedin className="h-5 w-5" />
            </Link>
            <Link href="/" className="text-gray-400 hover:text-[#3f48cc] transition-colors">
                <Github className="h-5 w-5" />
            </Link>
            <Link href="/" className="text-gray-400 hover:text-[#3f48cc] transition-colors">
                <Twitter className="h-5 w-5" />
            </Link>
        </div>
      </div>
    </footer>
  );
}

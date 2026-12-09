'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Download, MonitorSmartphone, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';

/**
 * @fileOverview PWA Install Controller
 * Handles the 'beforeinstallprompt' event and provides a UI trigger 
 * to install the web app to a home screen or desktop.
 */
export function PwaInstallButton({ className, variant = "default" }: { className?: string, variant?: "default" | "outline" | "ghost" }) {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isVisible, setIsVisible] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: any) => {
      // Prevent the mini-infobar from appearing on mobile
      e.preventDefault();
      // Stash the event so it can be triggered later.
      setDeferredPrompt(e);
      // Update UI notify the user they can install the PWA
      setIsVisible(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // Check if app is already installed
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsVisible(false);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;

    // Show the install prompt
    deferredPrompt.prompt();

    // Wait for the user to respond to the prompt
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === 'accepted') {
      console.log('User accepted the install prompt');
      setIsVisible(false);
    } else {
      console.log('User dismissed the install prompt');
    }

    // We've used the prompt, and can't use it again, throw it away
    setDeferredPrompt(null);
  };

  if (!isVisible) return null;

  return (
    <Button
      variant={variant}
      size="sm"
      onClick={handleInstallClick}
      className={cn(
        "h-8 sm:h-9 gap-2 font-black uppercase text-[8px] sm:text-[10px] tracking-widest rounded-full transition-all animate-in fade-in zoom-in duration-500",
        variant === "default" ? "bg-primary text-white shadow-lg shadow-primary/20" : "border-2",
        className
      )}
    >
      <Download className="h-3 w-3 sm:h-4 sm:w-4" />
      <span className="hidden xs:inline">Install App</span>
    </Button>
  );
}

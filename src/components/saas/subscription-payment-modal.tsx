'use client';

import { useState } from 'react';
import { 
    Dialog, 
    DialogContent, 
    DialogHeader, 
    DialogTitle, 
    DialogDescription 
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { 
    ShieldAlert, 
    Lock, 
    LogOut,
    TrendingUp,
    Calendar,
    Briefcase,
    MessageCircle,
    Mail,
    Loader2
} from 'lucide-react';
import { PRICING } from '@/lib/constants';
import { useAuth } from '@/firebase';
import Link from 'next/link';

interface SubscriptionPaymentModalProps {
  open: boolean;
  onClose: () => void;
  shopName: string;
  companyId?: string;
  allowClose?: boolean;
}

/**
 * @fileOverview Compact Access Locking Form
 * Forcibly traps focus for unpaid accounts.
 * Manual activation via Till 8560576.
 */
export function SubscriptionPaymentModal({ open, onClose, shopName, allowClose = false }: SubscriptionPaymentModalProps) {
  const auth = useAuth();

  const handleAction = (planId: string) => {
    auth?.signOut().then(() => {
        window.location.href = `/?plan=${planId}&showGuide=true#pricing`;
    });
  };

  const handleLogout = () => {
    auth?.signOut().then(() => {
        window.location.href = '/';
    });
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o && allowClose) onClose(); }}>
      <DialogContent 
        className="sm:max-w-md p-0 overflow-hidden border-none shadow-2xl rounded-[1.25rem] no-print" 
        onPointerDownOutside={(e) => !allowClose && e.preventDefault()} 
        onEscapeKeyDown={(e) => !allowClose && e.preventDefault()}
      >
        <div className="bg-destructive/5 p-4 text-center border-b border-destructive/10">
             <div className="bg-white p-2 rounded-full w-fit mx-auto mb-2 shadow-md ring-2 ring-destructive/5">
                <Lock className="h-4 w-4 text-destructive" />
             </div>
             <DialogTitle className="text-sm font-black uppercase tracking-tight text-destructive">
                {shopName}
             </DialogTitle>
             <DialogDescription className="sr-only">
                 Manual subscription renewal required.
             </DialogDescription>
        </div>

        <div className="p-5 space-y-5">
            <div className="text-center space-y-1.5">
                <p className="text-[10px] font-bold text-muted-foreground leading-relaxed uppercase">
                    Your payment was not received. To continue, select the options below.
                </p>
                <div className="bg-primary/5 p-3 rounded-xl space-y-2">
                    <p className="text-[8px] font-black uppercase tracking-widest text-primary/60">
                        Share confirmation on this number or email:
                    </p>
                    <div className="flex flex-col gap-1.5 justify-center">
                        <Link href="https://wa.me/254758673616" target="_blank" className="flex items-center justify-center gap-2 text-[9px] font-bold text-primary hover:underline">
                            <MessageCircle className="h-3 w-3" /> WhatsApp: +254 758 673 616
                        </Link>
                        <Link href="mailto:info@simonstyles.co.ke" className="flex items-center justify-center gap-2 text-[9px] font-bold text-primary hover:underline">
                            <Mail className="h-3 w-3" /> info@simonstyles.co.ke
                        </Link>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-2">
                {PRICING.PLANS.map((plan) => (
                    <button 
                        key={plan.id}
                        onClick={() => handleAction(plan.id)}
                        className="flex h-12 items-center justify-between px-4 bg-card border border-black/5 hover:border-primary hover:bg-primary/5 rounded-xl group transition-all text-left"
                    >
                        <div className="flex items-center gap-3">
                            <div className="p-1.5 bg-muted rounded-lg group-hover:bg-primary/10 transition-colors">
                                {plan.id === 'monthly' ? <Calendar className="h-3.5 w-3.5" /> : plan.id === 'quarterly' ? <TrendingUp className="h-3.5 w-3.5" /> : <Briefcase className="h-3.5 w-3.5" />}
                            </div>
                            <div>
                                <p className="text-[9px] font-black uppercase tracking-tight">{plan.name}</p>
                                <p className="text-[8px] font-bold text-muted-foreground uppercase opacity-60">{plan.duration}</p>
                            </div>
                        </div>
                        <span className="text-xs font-black tracking-tight text-primary">KES {plan.price.toLocaleString()}</span>
                    </button>
                ))}
            </div>
            
            <div className="pt-4 border-t flex flex-col gap-3">
                <div className="flex items-center justify-center gap-2 text-destructive animate-pulse">
                    <ShieldAlert className="h-3 w-3" />
                    <p className="text-[9px] font-black uppercase tracking-widest">Make payment now to continue</p>
                </div>
                
                <Button 
                    variant="ghost" 
                    onClick={handleLogout}
                    className="h-8 text-[8px] font-black uppercase tracking-[0.2em] text-muted-foreground hover:text-destructive rounded-lg"
                    data-logout-btn
                >
                    <LogOut className="h-3 w-3 mr-2" /> Exit Session
                </Button>
            </div>
        </div>

        <div className="p-3 bg-muted/30 border-t text-center">
            <p className="text-[7px] font-black uppercase text-muted-foreground tracking-widest opacity-40">
                Connected Shop Security &bull; Powered by Business Hub
            </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}

'use client';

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
    Mail
} from 'lucide-react';
import { PRICING } from '@/lib/constants';
import { useAuth } from '@/firebase';
import Link from 'next/link';

interface SubscriptionPaymentModalProps {
  open: boolean;
  onClose: () => void;
  shopName: string;
  allowClose?: boolean;
}

/**
 * @fileOverview Universal Access Locking Form
 * Simple fonts, non-bypassable, Logout & Redirect protocol.
 * Includes direct WhatsApp and Email contact for payment verification.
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
        className="sm:max-w-xl p-0 overflow-hidden border-none shadow-2xl rounded-[1.5rem] no-print" 
        onPointerDownOutside={(e) => !allowClose && e.preventDefault()} 
        onEscapeKeyDown={(e) => !allowClose && e.preventDefault()}
      >
        <div className="bg-destructive/10 p-6 text-center border-b border-destructive/20 relative">
             <div className="bg-white p-3 rounded-full w-fit mx-auto mb-4 shadow-lg ring-4 ring-destructive/5">
                <Lock className="h-6 w-6 text-destructive" />
             </div>
             <DialogTitle className="text-xl font-black uppercase tracking-tight text-destructive">
                {shopName}
             </DialogTitle>
             <DialogDescription className="sr-only">
                 Your account requires a manual subscription renewal to proceed.
             </DialogDescription>
        </div>

        <div className="p-8 space-y-8">
            <div className="text-center space-y-2">
                <p className="text-[11px] font-bold text-muted-foreground leading-relaxed uppercase">
                    Your payment was not received. To continue, select the options below.
                </p>
                <div className="bg-primary/5 p-4 rounded-2xl space-y-3">
                    <p className="text-[9px] font-black uppercase tracking-widest text-primary/60 leading-relaxed">
                        If you made payment share confirmation on this number or email:
                    </p>
                    <div className="flex flex-col sm:flex-row gap-2 justify-center">
                        <Button asChild variant="outline" className="h-8 text-[9px] font-black uppercase tracking-widest rounded-xl border-primary/20">
                            <Link href="https://wa.me/254758673616" target="_blank">
                                <MessageCircle className="h-3 w-3 mr-1.5 fill-primary text-primary" /> WhatsApp: +254758673616
                            </Link>
                        </Button>
                        <Button asChild variant="outline" className="h-8 text-[9px] font-black uppercase tracking-widest rounded-xl border-primary/20">
                            <Link href="mailto:info@simonstyles.co.ke">
                                <Mail className="h-3 w-3 mr-1.5 text-primary" /> info@simonstyles.co.ke
                            </Link>
                        </Button>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-3">
                {PRICING.PLANS.map((plan) => (
                    <button 
                        key={plan.id}
                        onClick={() => handleAction(plan.id)}
                        className="flex h-16 items-center justify-between px-6 bg-card border-2 border-black/5 hover:border-primary hover:bg-primary/5 rounded-2xl group transition-all text-left"
                    >
                        <div className="flex items-center gap-4">
                            <div className="p-2 bg-muted rounded-xl group-hover:bg-primary/10 transition-colors">
                                {plan.id === 'monthly' ? <Calendar className="h-4 w-4" /> : plan.id === 'quarterly' ? <TrendingUp className="h-4 w-4" /> : <Briefcase className="h-4 w-4" />}
                            </div>
                            <div>
                                <p className="text-[10px] font-black uppercase tracking-tight">{plan.name}</p>
                                <p className="text-[9px] font-bold text-muted-foreground uppercase opacity-60">Valid for {plan.duration}</p>
                            </div>
                        </div>
                        <span className="text-lg font-black tracking-tighter">KES {plan.price.toLocaleString()}</span>
                    </button>
                ))}
            </div>
            
            <div className="pt-6 border-t flex flex-col gap-4">
                <div className="flex items-center justify-center gap-2 text-destructive animate-pulse">
                    <ShieldAlert className="h-3 w-3" />
                    <p className="text-[9px] font-black uppercase tracking-widest">Make payment now to continue</p>
                </div>
                
                <Button 
                    variant="ghost" 
                    onClick={handleLogout}
                    className="h-10 text-[9px] font-black uppercase tracking-[0.3em] text-muted-foreground hover:text-destructive rounded-xl"
                    data-logout-btn
                >
                    <LogOut className="h-3.5 w-3.5 mr-2" /> Exit Session (Logout)
                </Button>
            </div>
        </div>

        <div className="p-4 bg-muted/30 border-t text-center">
            <p className="text-[8px] font-black uppercase text-muted-foreground tracking-widest opacity-40">
                Connected Shop Security & bull; Powered by Business Hub
            </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}

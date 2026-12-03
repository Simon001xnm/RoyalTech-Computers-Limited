'use client';

import { useState, useMemo } from 'react';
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
    Zap, 
    Loader2, 
    Smartphone, 
    CircleCheckBig, 
    Lock, 
    ExternalLink, 
    Copy, 
    ArrowLeft,
    TriangleAlert,
    CreditCard,
    LogOut
} from 'lucide-react';
import { PRICING } from '@/lib/constants';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { useFirestore, useAuth } from '@/firebase';
import { useSaaS } from '@/components/saas/saas-provider';
import { doc, updateDoc } from 'firebase/firestore';

interface SubscriptionPaymentModalProps {
  open: boolean;
  onClose: () => void;
  shopName: string;
  allowClose?: boolean;
}

/**
 * @fileOverview Mandatory Subscription Payment Gateway with Token Generation
 * Hardened to be non-dismissible for unpaid accounts.
 */
export function SubscriptionPaymentModal({ open, onClose, shopName, allowClose = false }: SubscriptionPaymentModalProps) {
  const [step, setStep] = useState<'picker' | 'payment'>('picker');
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [paymentMethod, setMethod] = useState<'mpesa' | 'paypal'>('mpesa');
  const [isProcessing, setIsProcessing] = useState(false);
  
  const { toast } = useToast();
  const { tenant } = useSaaS();
  const firestore = useFirestore();
  const auth = useAuth();

  const auditToken = useMemo(() => {
    if (!selectedPlan) return null;
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    const ts = Date.now().toString().slice(-4);
    return `NODE-${selectedPlan.id.substring(0, 3).toUpperCase()}-${random}-${ts}`;
  }, [selectedPlan]);

  const handleSelectPlan = (plan: any) => {
    setSelectedPlan(plan);
    setStep('payment');
  };

  const handleLogout = () => {
    auth?.signOut();
  };

  const handleNotifyAdmin = async () => {
    if (!tenant?.id || !selectedPlan) return;
    setIsProcessing(true);
    try {
        await updateDoc(doc(firestore, 'companies', tenant.id), {
            status: 'awaiting_payment_verification',
            pendingAuditToken: auditToken,
            pendingPlanId: selectedPlan.id,
            updatedAt: new Date().toISOString()
        });
        toast({ title: "Token Synchronized", description: "Audit token saved. Please share it with support." });
    } catch (e) {
        toast({ variant: 'destructive', title: "Sync Failed" });
    } finally {
        setIsProcessing(false);
    }
  };

  const copyToken = () => {
    if (auditToken) {
        navigator.clipboard.writeText(auditToken);
        toast({ title: "Copied!", description: "Token copied to clipboard." });
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o && allowClose) onClose(); }}>
      <DialogContent 
        className="sm:max-w-2xl p-0 overflow-hidden border-none shadow-2xl rounded-[2rem] no-print" 
        onPointerDownOutside={(e) => !allowClose && e.preventDefault()} 
        onEscapeKeyDown={(e) => !allowClose && e.preventDefault()}
      >
        <div className="bg-destructive/10 p-8 text-center border-b border-destructive/20 relative overflow-hidden">
             <div className="absolute top-0 right-0 opacity-5 -mr-10 -mt-10">
                 <ShieldAlert className="h-40 w-40 text-destructive" />
             </div>
             <div className="bg-white p-4 rounded-full w-fit mx-auto mb-6 shadow-xl ring-4 ring-destructive/10">
                <Lock className="h-10 w-10 text-destructive" />
             </div>
             <DialogTitle className="text-3xl font-black uppercase tracking-tighter text-destructive">
                Subscription Required
             </DialogTitle>
             <DialogDescription className="font-bold text-[11px] uppercase tracking-[0.2em] mt-2 text-destructive/60">
                 Workspace Identity: {shopName}
             </DialogDescription>
        </div>

        <div className="p-8">
            {step === 'picker' ? (
                <div className="space-y-6">
                    <div className="text-center space-y-2 mb-4">
                        <p className="text-sm font-bold text-muted-foreground">Please select a plan to activate your shop node. Access is currently restricted.</p>
                        <p className="text-[10px] font-black uppercase tracking-widest text-primary/40">Audit Token will be generated upon selection</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {PRICING.PLANS.map((plan) => (
                            <button 
                                key={plan.id}
                                onClick={() => handleSelectPlan(plan)}
                                className="p-6 bg-white border-2 border-black/5 hover:border-primary hover:scale-105 transition-all rounded-3xl text-left group shadow-sm hover:shadow-xl"
                            >
                                <div className="bg-primary/5 p-2 rounded-lg w-fit mb-4 group-hover:bg-primary group-hover:text-white transition-colors">
                                    <Zap className="h-4 w-4" />
                                </div>
                                <h3 className="font-black uppercase text-[10px] tracking-tight mb-1">{plan.name}</h3>
                                <p className="text-2xl font-black tabular-nums">{plan.price.toLocaleString()}</p>
                                <p className="text-[9px] font-bold text-muted-foreground uppercase mt-2">Valid for {plan.duration}</p>
                            </button>
                        ))}
                    </div>
                    
                    <div className="pt-6 border-t flex flex-col gap-3">
                        <p className="text-xs font-black text-destructive uppercase tracking-widest text-center">
                            * System lock active until payment is verified.
                        </p>
                        <Button 
                            variant="ghost" 
                            onClick={handleLogout}
                            className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground hover:text-destructive"
                            data-logout-btn
                        >
                            <LogOut className="h-3 w-3 mr-2" /> Exit Workspace (Logout)
                        </Button>
                    </div>
                </div>
            ) : (
                <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
                    <button 
                        onClick={() => setStep('picker')}
                        className="flex items-center gap-2 text-[10px] font-black uppercase text-muted-foreground hover:text-primary transition-colors"
                    >
                        <ArrowLeft className="h-3 w-3" /> Change Plan
                    </button>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-6">
                            <div className="p-6 bg-primary text-white rounded-[2rem] shadow-xl relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-4 opacity-10"><Zap className="h-20 w-20" /></div>
                                <p className="text-[9px] font-black uppercase tracking-widest opacity-60 mb-1">Your Audit Token</p>
                                <div className="flex items-center justify-between gap-4">
                                    <code className="text-lg font-black tracking-widest font-mono">{auditToken}</code>
                                    <Button variant="ghost" size="icon" onClick={copyToken} className="h-8 w-8 hover:bg-white/20"><Copy className="h-4 w-4" /></Button>
                                </div>
                                <p className="text-[8px] font-bold mt-4 uppercase tracking-tighter opacity-60">Plan: {selectedPlan.name} (KES {selectedPlan.price.toLocaleString()})</p>
                            </div>

                            <div className="p-6 bg-red-50 border-2 border-dashed border-red-200 rounded-[2rem] text-center">
                                <TriangleAlert className="h-6 w-6 text-red-600 mx-auto mb-2" />
                                <p className="text-[14px] font-black uppercase text-red-700 leading-tight">
                                    WE DO NOT ACCEPT CHEQUE
                                </p>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <div className="space-y-4">
                                <label className="text-[10px] font-black uppercase tracking-widest opacity-60">Settlement Gateway</label>
                                <div className="grid grid-cols-2 gap-3">
                                    <Button 
                                        variant="outline" 
                                        onClick={() => setMethod('mpesa')}
                                        className={cn("h-14 rounded-2xl border-2 flex flex-col gap-1", paymentMethod === 'mpesa' ? "border-green-600 bg-green-50" : "")}
                                    >
                                        <Smartphone className="h-4 w-4" />
                                        <span className="text-[9px] font-black uppercase">M-Pesa Till</span>
                                    </Button>
                                    <Button 
                                        variant="outline" 
                                        onClick={() => setMethod('paypal')}
                                        className={cn("h-14 rounded-2xl border-2 flex flex-col gap-1", paymentMethod === 'paypal' ? "border-blue-600 bg-blue-50" : "")}
                                    >
                                        <CreditCard className="h-4 w-4" />
                                        <span className="text-[9px] font-black uppercase">PayPal Hub</span>
                                    </Button>
                                </div>
                            </div>

                            <div className="bg-muted/50 p-6 rounded-[2rem] border-2 space-y-4">
                                {paymentMethod === 'mpesa' ? (
                                    <div className="space-y-3 text-center">
                                        <p className="text-[10px] font-black uppercase opacity-40">Payment Instructions</p>
                                        <div className="space-y-1">
                                            <p className="text-xs font-bold uppercase">Lipa Na M-Pesa (Till)</p>
                                            <p className="text-3xl font-black tracking-tighter text-green-700">{PRICING.TILL_NUMBER}</p>
                                        </div>
                                        <p className="text-[10px] font-bold text-muted-foreground pt-2">Pay KES {selectedPlan.price.toLocaleString()} then share your Audit Token with support.</p>
                                    </div>
                                ) : (
                                    <div className="space-y-4 text-center">
                                         <p className="text-[10px] font-black uppercase opacity-40">International Gateway</p>
                                         <Button asChild className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-black uppercase text-[10px] tracking-widest rounded-xl">
                                             <a href={PRICING.PAYPAL_LINK} target="_blank">Open PayPal Node <ExternalLink className="ml-2 h-3 w-3" /></a>
                                         </Button>
                                         <p className="text-[9px] font-bold text-muted-foreground">After PayPal settlement, share your Audit Token.</p>
                                    </div>
                                )}
                            </div>

                            <Button onClick={handleNotifyAdmin} disabled={isProcessing} className="w-full h-14 font-black uppercase tracking-widest shadow-xl rounded-2xl transition-all active:scale-95">
                                {isProcessing ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <CircleCheckBig className="h-5 w-5 mr-2" />}
                                Verify Settlement
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>

        <div className="p-6 bg-muted/30 border-t text-center">
            <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest leading-relaxed">
                Platform Security Protocol &bull; Audit-Ready Workspace &bull; Powered by Simon Styles
            </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}

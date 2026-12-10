'use client';

import { useUser, useAuth, useFirestore, useDoc, useMemoFirebase, useCollection } from '@/firebase';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect, useState, useCallback, useMemo } from 'react';
import { SidebarProvider, Sidebar, SidebarInset, SidebarHeader, SidebarContent, SidebarFooter, SidebarTrigger } from '@/components/ui/sidebar';
import { SidebarNav } from '@/components/layout/sidebar-nav';
import { APP_NAME } from '@/lib/constants';
import Link from 'next/link';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { Button } from '../ui/button';
import { LogOut, Building2, Wifi, WifiOff, Barcode, Shield, Settings, Zap, Clock, Search } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { doc, collection, query, where, addDoc, getDocs, limit } from 'firebase/firestore';
import type { User as AppUser, Company, Asset, Sale } from '@/types';
import { logger } from '@/lib/logger';
import { NotificationCenter } from '@/components/layout/notification-center';
import { PwaInstallButton } from '@/components/layout/pwa-install-button';
import { Input } from '../ui/input';
import { cn } from '@/lib/utils';
import { useSaaS } from '@/components/saas/saas-provider';
import { Badge } from '../ui/badge';
import { SubscriptionPaymentModal } from '@/components/saas/subscription-payment-modal';
import { startOfMonth, isBefore, parseISO, format, addDays } from 'date-fns';

const AUTH_PATHS = ['/login', '/signup'];
const PUBLIC_PREFIXES = ['/solutions', '/resources', '/support', '/company', '/legal'];

function SystemClock() {
    const [time, setTime] = useState(new Date());
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        const timer = setInterval(() => setTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    if (!mounted) return <div className="hidden lg:block w-32 h-8 bg-muted/10 rounded-lg mx-4" />;

    return (
        <div className="hidden md:flex flex-col items-end px-3 sm:px-4 border-l border-white/5 h-10 justify-center">
            <p className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-red-600 leading-none">
                {format(time, 'EEEE, MMM dd')}
            </p>
            <p className="text-[8px] sm:text-[9px] font-bold text-muted-foreground uppercase tracking-tight mt-1 leading-none">
                {format(time, 'yyyy')} | <span className="font-mono text-foreground">{format(time, 'hh:mm:ss a')}</span>
            </p>
        </div>
    );
}

function ScannerStatus() {
    const [isConnected, setIsConnected] = useState(false);

    useEffect(() => {
        const checkDevices = async () => {
            if (typeof navigator === 'undefined' || !('hid' in navigator)) return;
            try {
                // @ts-ignore
                const devices = await navigator.hid.getDevices();
                setIsConnected(devices.length > 0);
            } catch (e) {}
        };
        checkDevices();
        const handleConnect = () => setIsConnected(true);
        const handleDisconnect = async () => {
            // @ts-ignore
            const devices = await navigator.hid.getDevices();
            setIsConnected(devices.length > 0);
        };
        // @ts-ignore
        navigator.hid?.addEventListener('connect', handleConnect);
        // @ts-ignore
        navigator.hid?.addEventListener('disconnect', handleDisconnect);
        return () => {
            // @ts-ignore
            navigator.hid?.removeEventListener('connect', handleConnect);
            // @ts-ignore
            navigator.hid?.removeEventListener('disconnect', handleDisconnect);
        };
    }, []);

    return (
        <Badge 
            variant={isConnected ? "default" : "destructive"} 
            className={cn(
                "h-7 px-2 sm:px-3 font-black uppercase text-[7px] sm:text-[9px] tracking-widest border-2 transition-all shrink-0",
                isConnected ? "bg-green-50 border-green-600 text-white" : "bg-red-50 border-red-600 text-white"
            )}
        >
            {isConnected ? <Wifi className="h-2.5 w-2.5 sm:h-3 sm:w-3 sm:mr-1.5" /> : <WifiOff className="h-2.5 w-2.5 sm:h-3 sm:w-3 sm:mr-1.5" />}
            <span className="hidden xs:inline">{isConnected ? 'Scanner' : 'Offline'}</span>
        </Badge>
    );
}

function useSystemIntelligence(tenantId?: string | null) {
  const firestore = useFirestore();
  const { user } = useUser();

  const assetsQuery = useMemoFirebase(() => 
    tenantId ? query(collection(firestore, 'assets'), where('tenantId', '==', tenantId)) : null,
    [firestore, tenantId]
  );
  const salesQuery = useMemoFirebase(() => 
    tenantId ? query(collection(firestore, 'sales_transactions'), where('tenantId', '==', tenantId), where('status', 'in', ['Credit', 'Partial'])) : null,
    [firestore, tenantId]
  );

  const { data: assets } = useCollection<Asset>(assetsQuery);
  const { data: unpaidSales } = useCollection<Sale>(salesQuery);

  useEffect(() => {
    if (!tenantId || !user || !assets || !unpaidSales) return;

    const performCheck = async () => {
        const timestamp = new Date().toISOString();
        const monthStart = startOfMonth(new Date());

        for (const asset of assets) {
            const threshold = asset.minStock || 5;
            if (asset.currentStock < threshold && asset.status === 'Available') {
                const notifRef = collection(firestore, 'notifications');
                const q = query(
                    notifRef, 
                    where('tenantId', '==', tenantId), 
                    where('metadata.itemId', '==', asset.id),
                    limit(1)
                );
                const snap = await getDocs(q);
                
                if (snap.empty) {
                    await addDoc(notifRef, {
                        tenantId,
                        subject: `URGENT: Low Stock Alert`,
                        message: `The item "${asset.model}" has fallen below threshold (${asset.currentStock}).`,
                        priority: 'alert',
                        read: false,
                        createdAt: timestamp,
                        targetUserId: 'all',
                        metadata: { type: 'low_stock', itemId: asset.id }
                    });
                }
            }
        }

        const customersWithDebtAlerts = new Set<string>();
        for (const sale of unpaidSales) {
            const saleDate = parseISO(sale.date);
            if (isBefore(saleDate, monthStart)) {
                if (customersWithDebtAlerts.has(sale.customerId)) continue;

                const notifRef = collection(firestore, 'notifications');
                const q = query(
                    notifRef, 
                    where('tenantId', '==', tenantId), 
                    where('metadata.customerId', '==', sale.customerId),
                    where('metadata.type', '==', 'aging_debt'),
                    limit(1)
                );
                const snap = await getDocs(q);

                if (snap.empty) {
                    await addDoc(notifRef, {
                        tenantId,
                        subject: `Account Audit: Aging Debt`,
                        message: `Account "${sale.customerName}" has a pending balance carried over from last month.`,
                        priority: 'important',
                        read: false,
                        createdAt: timestamp,
                        targetUserId: 'all',
                        metadata: { 
                            type: 'aging_debt', 
                            customerId: sale.customerId
                        }
                    });
                    customersWithDebtAlerts.add(sale.customerId);
                }
            }
        }
    };

    performCheck();
  }, [tenantId, user, assets, unpaidSales, firestore]);
}

function BrandedLoader() {
    return (
        <div className="fixed inset-0 flex flex-col items-center justify-center bg-[#0a0a0a] z-[9999] animate-in fade-in duration-300">
            <div className="relative h-20 w-20 sm:h-24 sm:w-24">
                <div className="absolute inset-0 border-4 border-white/5 rounded-full" />
                <div className="absolute inset-0 border-4 border-t-white rounded-full animate-spin shadow-[0_0_20px_rgba(255,255,255,0.2)]" />
                <div className="absolute inset-0 flex items-center justify-center">
                    <Zap className="h-6 w-6 sm:h-8 sm:w-8 text-white fill-white animate-pulse" />
                </div>
            </div>
        </div>
    );
}

function PendingApprovalView({ companyName, onLogout }: { companyName: string, onLogout: () => void }) {
    return (
        <div className="fixed inset-0 flex items-center justify-center bg-[#f8f9fa] z-[9999] p-6">
            <div className="max-w-md w-full text-center space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="bg-white p-10 rounded-[3rem] shadow-2xl border-none ring-1 ring-black/5 space-y-6">
                    <div className="bg-primary/10 p-5 rounded-[2rem] w-fit mx-auto relative group">
                        <Loader2 className="h-12 w-12 text-primary animate-spin" />
                        <Shield className="h-6 w-6 text-primary absolute inset-0 m-auto" />
                    </div>
                    <div className="space-y-2">
                        <h1 className="text-2xl font-black uppercase tracking-tighter">Identity Pending Verification</h1>
                        <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Workspace: {companyName}</p>
                    </div>
                    <div className="p-5 bg-muted/30 rounded-2xl border-2 border-dashed text-sm font-medium leading-relaxed italic text-muted-foreground">
                        "Installation successful. Our engineers are currently verifying your business identity and security protocols. This node will be active shortly."
                    </div>
                    <div className="pt-4 flex flex-col gap-3">
                        <Button variant="outline" onClick={onLogout} className="h-12 rounded-xl font-bold uppercase text-[10px] tracking-widest border-2">
                            <LogOut className="h-4 w-4 mr-2" /> Exit Installation
                        </Button>
                    </div>
                </div>
                <p className="text-[9px] font-black uppercase text-muted-foreground tracking-[0.3em] opacity-40">Business Hub Cloud Infrastructure</p>
            </div>
        </div>
    );
}

function AuthenticatedLayout({ children, userProfile, company }: { children: React.ReactNode, userProfile: AppUser | null, company: Company | null | undefined }) {
    const { user } = useUser();
    const auth = useAuth();
    const [barcodeBuffer, setBarcodeBuffer] = useState("");
    const [showLock, setShowLock] = useState(false);

    const isSuperAdmin = userProfile?.role === 'super_admin';
    
    const isPending = !isSuperAdmin && company?.status === 'pending';
    const isPaid = isSuperAdmin || company?.isPaid === true;
    
    // 7 DAY TRIAL LOGIC
    const trialExpiry = useMemo(() => {
        if (!company?.createdAt) return null;
        return addDays(parseISO(company.createdAt), 7);
    }, [company?.createdAt]);
    
    const isWithinTrial = useMemo(() => {
        if (!trialExpiry) return false;
        return new Date() < trialExpiry;
    }, [trialExpiry]);

    const isUnpaidAndExpired = !isPaid && !isWithinTrial;

    useSystemIntelligence(userProfile?.tenantId);

    const handleLogout = useCallback(() => {
        if (auth) {
            logger.business('Identity', 'Shop Session Ended', { email: user?.email });
            auth.signOut();
        }
    }, [auth, user?.email]);

    const handleGlobalInteraction = (e: React.MouseEvent) => {
        if (!isUnpaidAndExpired) return;
        const target = e.target as HTMLElement;
        if (target.closest('[data-logout-btn]') || target.closest('[data-profile-trigger]')) return;
        e.preventDefault();
        e.stopPropagation();
        setShowLock(true);
    };

    if (isPending) {
        return <PendingApprovalView companyName={company?.name || 'My Shop'} onLogout={handleLogout} />;
    }

  return (
    <div 
        className="min-h-screen relative flex flex-col transition-opacity duration-500" 
        onClickCapture={handleGlobalInteraction}
        onContextMenuCapture={handleGlobalInteraction}
    >
        <SidebarProvider defaultOpen={false}>
        <Sidebar variant="sidebar" collapsible="icon" className="bg-transparent border-none no-print group-data-[side=left]:ml-4 group-data-[side=left]:my-4 z-40 hidden md:flex">
            <div className="flex flex-col h-full bg-sidebar rounded-[2.5rem] shadow-2xl border-sidebar-border overflow-hidden">
                <SidebarHeader className="p-6 pb-2 space-y-4 group-data-[collapsible=icon]:p-2 group-data-[collapsible=icon]:pb-4">
                    <div className="flex items-center gap-3 px-2 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
                        <div className="h-10 w-10 shrink-0 bg-primary/10 rounded-xl flex items-center justify-center border border-primary/20 overflow-hidden shadow-sm">
                            {isSuperAdmin ? <Zap className="h-5 w-5 text-primary" /> : company?.logoUrl ? <img src={company.logoUrl} className="h-full w-full object-contain p-1" alt="Logo" /> : <Building2 className="h-5 w-5 text-primary" />}
                        </div>
                        <div className="overflow-hidden group-data-[collapsible=icon]:hidden">
                            <p className="text-sm font-black uppercase tracking-tighter truncate text-foreground">{isSuperAdmin ? "Business Hub" : (company?.name || APP_NAME)}</p>
                        </div>
                    </div>
                </SidebarHeader>
                <SidebarContent className="px-4 group-data-[collapsible=icon]:px-1 overflow-y-auto flex-1 min-0 no-scrollbar">
                    <SidebarNav />
                </SidebarContent>
                <SidebarFooter className="p-6 space-y-4 group-data-[collapsible=icon]:p-2 group-data-[collapsible=icon]:pb-6 group-data-[collapsible=icon]:items-center mt-auto border-t border-white/5 bg-sidebar">
                    <Button variant="ghost" size="icon" className="h-8 w-8 mx-auto text-muted-foreground hover:text-destructive" onClick={handleLogout} data-logout-btn title="Exit Hub">
                        <LogOut className="h-4 w-4" />
                    </Button>
                </SidebarFooter>
            </div>
        </Sidebar>

        <SidebarInset className="min-h-screen bg-muted/10 relative flex flex-col">
            <header className="sticky top-1 sm:top-4 z-30 mx-1 sm:mx-4 flex h-12 sm:h-20 items-center justify-between border bg-background/95 backdrop-blur-sm px-2 sm:px-4 no-print rounded-lg sm:rounded-2xl shadow-sm text-foreground">
            <div className="flex items-center gap-1 sm:gap-4 overflow-hidden">
                <SidebarTrigger className="h-8 w-8" />
                <Link href="/" className="flex items-center gap-1.5 font-bold text-sm sm:text-lg overflow-hidden">
                    <div className="bg-primary p-0.5 sm:p-1 rounded-md sm:rounded-lg shadow-sm shrink-0">
                        <Building2 className="h-3 w-3 sm:h-4 sm:w-4 text-white" />
                    </div>
                    <span className="font-black uppercase tracking-tighter truncate max-w-[80px] sm:max-w-none text-foreground">{isSuperAdmin ? "Control Hub" : (company?.name || APP_NAME)}</span>
                </Link>
            </div>

            <div className="flex items-center gap-2 flex-1 max-w-[320px] px-2 sm:px-4">
                <div className="relative w-full flex items-center bg-white rounded-full shadow-sm ring-1 ring-black/5 p-0.5 group focus-within:ring-primary/20 transition-all">
                    <Input 
                        placeholder="" 
                        value={barcodeBuffer} 
                        onChange={(e) => setBarcodeBuffer(e.target.value)} 
                        className="h-8 sm:h-9 border-none bg-transparent focus-visible:ring-0 text-[10px] sm:text-xs font-bold pl-4 pr-10 shadow-none" 
                    />
                    <div className="absolute right-0.5 h-7 w-7 sm:h-8 sm:w-8 bg-primary rounded-full flex items-center justify-center shadow-lg group-focus-within:scale-105 transition-transform">
                        <Search className="h-3 w-3 sm:h-4 sm:w-4 text-white" />
                    </div>
                </div>
                <ScannerStatus />
            </div>
            
            <div className="flex items-center gap-1.5 sm:gap-4 shrink-0">
                <PwaInstallButton className="hidden sm:flex" />
                <SystemClock />
                <NotificationCenter />
                {user && (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild data-profile-trigger>
                    <Button variant="ghost" className="relative h-8 w-8 sm:h-10 sm:w-10 rounded-full shrink-0">
                        <Avatar className="h-8 w-8 sm:h-10 sm:w-10 border-2 border-primary/20 shadow-sm bg-white">
                        <AvatarFallback className="bg-primary text-primary-foreground text-[7px] sm:text-[10px] font-black uppercase">
                            {isSuperAdmin ? "BH" : (company?.name?.substring(0, 2).toUpperCase() || 'CP')}
                        </AvatarFallback>
                        </Avatar>
                    </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-56" align="end" forceMount>
                    <DropdownMenuLabel className="font-normal">
                        <div className="flex flex-col space-y-1">
                            <p className="text-xs font-black uppercase tracking-tight leading-none truncate pt-1">
                                {isSuperAdmin ? "Business Hub Manager" : (company?.name || 'Workspace Account')}
                            </p>
                        </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {!isSuperAdmin && (
                        <Link href="/profile" data-settings-link>
                            <DropdownMenuItem className="cursor-pointer font-bold text-xs uppercase tracking-tight py-2">
                                <Settings className="mr-2 h-4 w-4" />
                                <span>Shop Settings</span>
                            </DropdownMenuItem>
                        </Link>
                    )}
                    <DropdownMenuItem className="sm:hidden cursor-pointer font-bold text-xs uppercase tracking-tight py-2 p-0">
                        <PwaInstallButton className="w-full justify-start rounded-none px-2 h-10" variant="ghost" />
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:text-destructive cursor-pointer font-bold text-xs uppercase tracking-tight py-2" data-logout-btn>
                        <LogOut className="mr-2 h-4 w-4" />
                        <span>Exit Hub</span>
                    </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
                )}
            </div>
            </header>

            <main className="flex-1 p-1 sm:p-4 lg:p-8 overflow-x-hidden relative no-scrollbar">
                {children}
            </main>
            
            <SubscriptionPaymentModal 
                open={showLock} 
                onClose={() => setShowLock(false)} 
                shopName={company?.name || 'My Shop'} 
                companyId={company?.id}
                allowClose={false}
            />
        </SidebarInset>
        </SidebarProvider>
    </div>
  );
}

export function AuthGuard({ children }: { children: React.ReactNode }) {
    const { user, isUserLoading } = useUser();
    const firestore = useFirestore();
    const pathname = usePathname();
    const router = useRouter();

    const userProfileRef = useMemoFirebase(() => 
        user ? doc(firestore, 'users', user.uid) : null, 
        [firestore, user]
    );
    const { data: userProfile, isLoading: isProfileLoading } = useDoc<AppUser>(userProfileRef);

    const companyRef = useMemoFirebase(() => 
        userProfile?.tenantId ? doc(firestore, 'companies', userProfile.tenantId) : null,
        [firestore, userProfile?.tenantId]
    );
    const { data: company, isLoading: isCompanyLoading } = useDoc<Company>(companyRef);

    const isPublic = pathname === '/' || AUTH_PATHS.includes(pathname) || PUBLIC_PREFIXES.some(prefix => pathname.startsWith(prefix));

    useEffect(() => {
        if (!isUserLoading && !user && !isPublic) {
            router.replace('/');
        }
    }, [user, isUserLoading, isPublic, router]);

    if (isUserLoading || isProfileLoading || (user && isCompanyLoading)) {
        if (isPublic) return <>{children}</>;
        return <BrandedLoader />;
    }

    if (!user) {
        if (isPublic) return <>{children}</>;
        return null; 
    }

    return (
        <AuthenticatedLayout userProfile={userProfile} company={company}>
            {children}
        </AuthenticatedLayout>
    );
}

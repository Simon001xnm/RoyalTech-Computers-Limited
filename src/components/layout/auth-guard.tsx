'use client';

import { useUser, useAuth, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect, useState, useCallback, useMemo } from 'react';
import { SidebarProvider, Sidebar, SidebarInset, SidebarHeader, SidebarContent, SidebarFooter, SidebarTrigger } from '@/components/ui/sidebar';
import { SidebarNav } from '@/components/layout/sidebar-nav';
import { APP_NAME } from '@/lib/constants';
import Link from 'next/link';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { Button } from '../ui/button';
import { LogOut, Building2, Wifi, WifiOff, Barcode, Shield, Settings, Zap, Clock } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { doc } from 'firebase/firestore';
import type { User as AppUser, Company } from '@/types';
import { logger } from '@/lib/logger';
import { NotificationCenter } from '@/components/layout/notification-center';
import { Input } from '../ui/input';
import { cn } from '@/lib/utils';
import { useSaaS } from '@/components/saas/saas-provider';
import { Badge } from '../ui/badge';
import { SubscriptionPaymentModal } from '@/components/saas/subscription-payment-modal';
import { differenceInSeconds, parseISO, addHours } from 'date-fns';

const AUTH_PATHS = ['/login', '/signup'];
const PUBLIC_PREFIXES = ['/solutions', '/resources', '/support', '/company', '/legal'];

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

function LiveGraceTimer({ startedAt }: { startedAt: string }) {
    const [timeLeft, setTimeLeft] = useState("");

    useEffect(() => {
        const updateTimer = () => {
            const expiry = addHours(parseISO(startedAt), 24);
            const diffSeconds = differenceInSeconds(expiry, new Date());
            
            if (diffSeconds <= 0) {
                setTimeLeft("00:00:00");
                return;
            }

            const h = Math.floor(diffSeconds / 3600);
            const m = Math.floor((diffSeconds % 3600) / 60);
            const s = diffSeconds % 60;
            
            setTimeLeft(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`);
        };

        const interval = setInterval(updateTimer, 1000);
        updateTimer();
        return () => clearInterval(interval);
    }, [startedAt]);

    return <span className="font-mono text-xs sm:text-sm">{timeLeft}</span>;
}

function GracePeriodBanner({ startedAt }: { startedAt: string }) {
    return (
        <div className="w-full bg-orange-600 text-white px-4 py-2 flex items-center justify-between sticky top-0 z-[60] shadow-xl no-print">
            <div className="flex items-center gap-3">
                <Clock className="h-4 w-4 animate-pulse" />
                <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
                    <p className="text-[10px] font-black uppercase tracking-widest">
                        Grace Period Active
                    </p>
                    <div className="bg-black/20 px-2 py-0.5 rounded flex items-center gap-2">
                        <p className="text-[9px] font-bold opacity-60 uppercase">Time Remaining:</p>
                        <LiveGraceTimer startedAt={startedAt} />
                    </div>
                </div>
            </div>
            <div className="flex items-center gap-3">
                <p className="text-[9px] font-bold uppercase hidden md:block opacity-80">Renew subscription to avoid automatic lockdown</p>
                <Button variant="outline" className="h-8 px-4 bg-white text-orange-700 border-none font-black text-[9px] uppercase tracking-widest hover:bg-orange-50" asChild>
                    <Link href="/profile">Renew Now</Link>
                </Button>
            </div>
        </div>
    );
}

function BrandedLoader({ title }: { title?: string }) {
    return (
        <div className="flex h-screen w-full flex-col items-center justify-center bg-[#0a0a0a] text-white space-y-8 animate-in fade-in duration-1000">
            <div className="relative h-20 w-20 sm:h-24 sm:w-24">
                <div className="absolute inset-0 border-4 border-primary/20 rounded-full" />
                <div className="absolute inset-0 border-4 border-t-primary rounded-full animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center">
                    <Zap className="h-6 w-6 sm:h-8 sm:w-8 text-primary fill-primary animate-pulse" />
                </div>
            </div>
            <div className="text-center px-6">
                <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tighter text-white">
                    {title || "Business Hub"}
                </h2>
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
    const isUnpaid = !isSuperAdmin && company?.isPaid !== true;

    const graceStatus = useMemo(() => {
        if (!company?.gracePeriodStartedAt) return { active: false, startedAt: null };
        const expiry = addHours(parseISO(company.gracePeriodStartedAt), 24);
        const active = differenceInSeconds(expiry, new Date()) > 0;
        return { active, startedAt: company.gracePeriodStartedAt };
    }, [company?.gracePeriodStartedAt]);

    const handleLogout = useCallback(() => {
        if (auth) {
            logger.business('Identity', 'Shop Session Ended', { email: user?.email });
            auth.signOut();
        }
    }, [auth, user?.email]);

    /**
     * GLOBAL INTERACTION INTERCEPTOR
     * Blocks all activity for unpaid accounts unless in active grace period.
     */
    const handleGlobalInteraction = (e: React.MouseEvent) => {
        if (!isUnpaid || graceStatus.active) return;
        
        const target = e.target as HTMLElement;
        const isLogoutAction = target.closest('[data-logout-btn]');
        const isProfileTrigger = target.closest('[data-profile-trigger]');

        if (isLogoutAction || isProfileTrigger) {
            return;
        }

        e.preventDefault();
        e.stopPropagation();
        setShowLock(true);
    };

  return (
    <div 
        className="min-h-screen relative flex flex-col" 
        onClickCapture={handleGlobalInteraction}
        onContextMenuCapture={handleGlobalInteraction}
    >
        {graceStatus.active && graceStatus.startedAt && <GracePeriodBanner startedAt={graceStatus.startedAt} />}

        <SidebarProvider defaultOpen={false}>
        <Sidebar variant="sidebar" collapsible="icon" className="bg-transparent border-none no-print group-data-[side=left]:ml-4 group-data-[side=left]:my-4 z-40 hidden md:flex">
            <div className="flex flex-col h-full bg-sidebar rounded-[2.5rem] shadow-2xl border border-sidebar-border overflow-hidden">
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
                <SidebarContent className="px-4 group-data-[collapsible=icon]:px-1 overflow-y-auto flex-1 min-0">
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

            <div className="flex items-center gap-2 flex-1 max-w-[400px] px-2">
                <div className="relative w-full">
                    <Barcode className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-primary opacity-40" />
                    <Input placeholder="SCAN/TYPE CODE..." value={barcodeBuffer} onChange={(e) => setBarcodeBuffer(e.target.value)} className="h-8 sm:h-11 pl-8 bg-muted/20 border-none font-black text-[8px] sm:text-[10px] rounded-xl" />
                </div>
                <ScannerStatus />
            </div>
            
            <div className="flex items-center gap-1.5 sm:gap-4 shrink-0">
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
                        <p className="text-[10px] font-black uppercase tracking-widest text-primary">{isSuperAdmin ? "Platform Controller" : "Current System"}</p>
                        <p className="text-xs font-black uppercase tracking-tight leading-none truncate">{isSuperAdmin ? "Business Hub" : (company?.name || 'My Shop')}</p>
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
                    <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:text-destructive cursor-pointer font-bold text-xs uppercase tracking-tight py-2" data-logout-btn>
                        <LogOut className="mr-2 h-4 w-4" />
                        <span>Exit Area</span>
                    </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
                )}
            </div>
            </header>

            <main className="flex-1 p-1 sm:p-4 lg:p-8 overflow-x-hidden relative">
                {children}
            </main>
            
            <SubscriptionPaymentModal 
                open={showLock} 
                onClose={() => setShowLock(false)} 
                shopName={company?.name || 'My Shop'} 
                companyId={company?.id}
                hasUsedGrace={company?.hasUsedGracePeriod}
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

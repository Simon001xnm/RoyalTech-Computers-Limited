'use client';

import React, { createContext, useContext, useMemo, useEffect, useState } from 'react';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc, updateDoc, collection, query, where, getDocs } from 'firebase/firestore';
import type { Tenant, SubscriptionPlan, SaaSContextState, SubscriptionTier } from '@/types/saas';
import { useToast } from '@/hooks/use-toast';
import type { User as AppUser, Company } from '@/types';
import { PRICING } from '@/lib/constants';
import { addDays, parseISO } from 'date-fns';

const DEFAULT_PLANS: Record<SubscriptionTier, SubscriptionPlan> = {
  free: { id: 'plan_trial', name: 'Trial Workspace', tier: 'free', maxAssets: 50, maxSalesPerMonth: 100, enableBranding: false, enableTracking: false, priceMonthly: 0, currency: 'KES' },
  basic: { id: 'plan_standard', name: 'Standard Account', tier: 'basic', maxAssets: 9999, maxSalesPerMonth: 9999, enableBranding: true, enableTracking: true, priceMonthly: PRICING.ANNUAL_SUBSCRIPTION, currency: 'KES' },
  pro: { id: 'plan_pro', name: 'Enterprise Hub', tier: 'pro', maxAssets: 9999, maxSalesPerMonth: 9999, enableBranding: true, enableTracking: true, priceMonthly: PRICING.ANNUAL_SUBSCRIPTION, currency: 'KES' },
  legacy_pro: { id: 'plan_legacy', name: 'Legacy Pro (v1.0)', tier: 'legacy_pro', maxAssets: 9999, maxSalesPerMonth: 9999, enableBranding: true, enableTracking: true, priceMonthly: 0, currency: 'KES' },
};

const SaaSContext = createContext<SaaSContextState | undefined>(undefined);

export function SaaSProvider({ children }: { children: React.ReactNode }) {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const [cachedTenantId, setCachedTenantId] = useState<string | null>(null);
  const [availableWorkspaces, setAvailableWorkspaces] = useState<Company[]>([]);
  const [isWorkspacesLoading, setIsWorkspacesLoading] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
        const saved = localStorage.getItem('rcl_last_tenant_id');
        if (saved) setCachedTenantId(saved);
    }
  }, []);

  const userRef = useMemoFirebase(() => user ? doc(firestore, 'users', user.uid) : null, [firestore, user]);
  const { data: userProfile, isLoading: isProfileLoading } = useDoc<AppUser>(userRef);

  const effectiveTenantId = userProfile?.tenantId || cachedTenantId;

  const companyRef = useMemoFirebase(() => 
    effectiveTenantId ? doc(firestore, 'companies', effectiveTenantId) : null,
    [firestore, effectiveTenantId]
  );
  const { data: activeCompany, isLoading: isCompanyLoading } = useDoc<any>(companyRef);

  useEffect(() => {
    if (!userProfile?.tenantIds || userProfile.tenantIds.length === 0) {
        setAvailableWorkspaces([]);
        return;
    }

    const fetchWorkspaces = async () => {
        setIsWorkspacesLoading(true);
        try {
            const q = query(collection(firestore, 'companies'), where('id', 'in', userProfile.tenantIds));
            const snap = await getDocs(q);
            const workspaces = snap.docs.map(d => ({ ...d.data(), id: d.id } as Company));
            setAvailableWorkspaces(workspaces);
        } catch (e) {
            console.error("Workspace fetch error:", e);
        } finally {
            setIsWorkspacesLoading(false);
        }
    };

    fetchWorkspaces();
  }, [userProfile?.tenantIds, firestore]);

  useEffect(() => {
    if (userProfile?.tenantId) {
        localStorage.setItem('rcl_last_tenant_id', userProfile.tenantId);
    }
  }, [userProfile?.tenantId]);

  const tenantData = useMemo<Tenant | null>(() => {
    if (!activeCompany) return null;
    return {
        id: activeCompany.id,
        name: activeCompany.name,
        ownerId: activeCompany.createdBy?.uid || 'unknown',
        tier: (activeCompany.plan as SubscriptionTier) || 'free',
        status: (activeCompany.status as any) || 'active',
        createdAt: activeCompany.createdAt,
        features: ['all']
    };
  }, [activeCompany]);

  const trialStatus = useMemo(() => {
    if (!activeCompany?.createdAt) return { active: false, remaining: 0 };
    const expiry = addDays(parseISO(activeCompany.createdAt), 7);
    const now = new Date();
    const active = now < expiry;
    const diff = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return { active, remaining: active ? diff : 0 };
  }, [activeCompany?.createdAt]);

  const activePlan = useMemo(() => {
      if (!tenantData) return null;
      return DEFAULT_PLANS[tenantData.tier] || DEFAULT_PLANS.free;
  }, [tenantData]);

  const switchTenant = async (newTenantId: string) => {
    if (!user || !userRef) return;
    try {
        await updateDoc(userRef, { tenantId: newTenantId });
        localStorage.setItem('rcl_last_tenant_id', newTenantId);
        toast({ title: 'Workspace Switched' });
    } catch (e: any) {
        toast({ variant: 'destructive', title: 'Switch Failed' });
    }
  };

  const contextValue = useMemo(() => ({
    tenant: tenantData,
    plan: activePlan,
    usage: { assets: 0, salesThisMonth: 0 },
    isLoading: isUserLoading || isProfileLoading || (!!effectiveTenantId && isCompanyLoading) || isWorkspacesLoading,
    isLegacyUser: activePlan?.tier === 'legacy_pro' || userProfile?.role === 'super_admin',
    isTrialActive: trialStatus.active,
    trialDaysRemaining: trialStatus.remaining,
    availableWorkspaces,
    switchTenant
  }), [tenantData, activePlan, isUserLoading, isProfileLoading, isCompanyLoading, isWorkspacesLoading, userProfile?.role, effectiveTenantId, availableWorkspaces, trialStatus]);

  return (
    <SaaSContext.Provider value={contextValue}>
      {children}
    </SaaSContext.Provider>
  );
}

export function useSaaS() {
  const context = useContext(SaaSContext);
  if (context === undefined) throw new Error('useSaaS must be used within a SaaSProvider');
  return context;
}

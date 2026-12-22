import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';

import { cloudConfigured, supabase } from '../lib/supabase';

export type ContributionStatus = 'host' | 'due' | 'received';

export type PlanMember = {
  id: string;
  name: string;
  status: ContributionStatus;
};

export type SharedPlan = {
  id: string;
  name: string;
  monthlyCost: number;
  members: PlanMember[];
};

type PlanDataContextValue = {
  plans: SharedPlan[];
  session: Session | null;
  cloudConfigured: boolean;
  authLoading: boolean;
  isSyncing: boolean;
  syncError: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<boolean>;
  signOut: () => Promise<void>;
  addPlan: (name: string, monthlyCost: number, participantNames: string[]) => Promise<void>;
  updatePlan: (
    planId: string,
    name: string,
    monthlyCost: number,
    participantNames: string[],
  ) => Promise<void>;
  toggleContribution: (planId: string, memberId: string) => Promise<void>;
};

const initialPlans: SharedPlan[] = [
  {
    id: 'music',
    name: 'Music family plan',
    monthlyCost: 19.99,
    members: [
      { id: 'music-host', name: 'You · host', status: 'host' },
      { id: 'music-morgan', name: 'Morgan', status: 'received' },
      { id: 'music-alex', name: 'Alex', status: 'received' },
      { id: 'music-jamie', name: 'Jamie', status: 'due' },
    ],
  },
  {
    id: 'video',
    name: 'Video plan',
    monthlyCost: 24.99,
    members: [
      { id: 'video-host', name: 'You · host', status: 'host' },
      { id: 'video-riley', name: 'Riley', status: 'received' },
      { id: 'video-casey', name: 'Casey', status: 'due' },
    ],
  },
];

const PlanDataContext = createContext<PlanDataContextValue | null>(null);

function getUniqueParticipantNames(participantNames: string[]) {
  return participantNames.reduce<string[]>((names, currentName) => {
    const normalizedName = currentName.trim();
    const isAlreadyIncluded = names.some(
      (existingName) => existingName.toLowerCase() === normalizedName.toLowerCase(),
    );
    if (normalizedName && normalizedName.toLowerCase() !== 'you' && !isAlreadyIncluded) {
      names.push(normalizedName);
    }
    return names;
  }, []);
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'An unexpected cloud sync error occurred.';
}

export function PlanDataProvider({ children }: { children: ReactNode }) {
  const [plans, setPlans] = useState<SharedPlan[]>(cloudConfigured ? [] : initialPlans);
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(cloudConfigured);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    let active = true;
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setAuthLoading(false);
    });

    void supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) setSyncError(error.message);
      setSession(data.session);
      setAuthLoading(false);
    }).catch((error: unknown) => {
      if (!active) return;
      setSyncError(getErrorMessage(error));
      setAuthLoading(false);
    });

    return () => {
      active = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!cloudConfigured) {
      setPlans(initialPlans);
      return;
    }
    if (authLoading) return;
    if (!supabase || !session) {
      setPlans([]);
      setIsSyncing(false);
      return;
    }

    let active = true;
    setIsSyncing(true);
    setSyncError(null);

    void (async () => {
      try {
        const { data, error } = await supabase
          .from('shared_plans')
          .select('id, name, monthly_cost, members')
          .eq('owner_id', session.user.id)
          .order('created_at', { ascending: true });
        if (!active) return;
        if (error) {
          setSyncError(error.message);
          setPlans([]);
        } else {
          setPlans(
            data.map((row) => ({
              id: row.id,
              name: row.name,
              monthlyCost: Number(row.monthly_cost),
              members: row.members as PlanMember[],
            })),
          );
        }
        setIsSyncing(false);
      } catch (error: unknown) {
        if (!active) return;
        setSyncError(getErrorMessage(error));
        setPlans([]);
        setIsSyncing(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [authLoading, session]);

  const signIn = async (email: string, password: string) => {
    if (!supabase) throw new Error('Cloud sync is not configured.');
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) throw error;
  };

  const signUp = async (email: string, password: string) => {
    if (!supabase) throw new Error('Cloud sync is not configured.');
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
    });
    if (error) throw error;
    return data.session !== null;
  };

  const signOut = async () => {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  };

  const persistPlan = async (plan: SharedPlan) => {
    if (!supabase || !session) throw new Error('Sign in before saving a plan.');
    setSyncError(null);
    const { error } = await supabase.from('shared_plans').upsert(
      {
        id: plan.id,
        owner_id: session.user.id,
        name: plan.name,
        monthly_cost: plan.monthlyCost,
        members: plan.members,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' },
    );
    if (error) {
      setSyncError(error.message);
      throw error;
    }
  };

  const toggleContribution = async (planId: string, memberId: string) => {
    const plan = plans.find((currentPlan) => currentPlan.id === planId);
    if (!plan) throw new Error('This plan is no longer available.');
    const member = plan.members.find((currentMember) => currentMember.id === memberId);
    if (!member || member.status === 'host') return;

    const nextStatus: ContributionStatus = member.status === 'due' ? 'received' : 'due';
    const updatedPlan: SharedPlan = {
      ...plan,
      members: plan.members.map((currentMember) =>
        currentMember.id !== memberId
          ? currentMember
          : { ...currentMember, status: nextStatus },
      ),
    };
    if (cloudConfigured) await persistPlan(updatedPlan);
    setPlans((currentPlans) =>
      currentPlans.map((currentPlan) => currentPlan.id === planId ? updatedPlan : currentPlan),
    );
  };

  const addPlan = async (name: string, monthlyCost: number, participantNames: string[]) => {
    const localId = `plan-${Date.now()}`;
    const uniqueNames = getUniqueParticipantNames(participantNames);
    const newPlan: SharedPlan = {
      id: localId,
      name: name.trim(),
      monthlyCost,
      members: [
        { id: `${localId}-host`, name: 'You · host', status: 'host' },
        ...uniqueNames.map((memberName, index) => ({
          id: `${localId}-member-${index}`,
          name: memberName,
          status: 'due' as const,
        })),
      ],
    };

    if (cloudConfigured) {
      if (!supabase || !session) throw new Error('Sign in before saving a plan.');
      setSyncError(null);
      const { data, error } = await supabase
        .from('shared_plans')
        .insert({
          owner_id: session.user.id,
          name: newPlan.name,
          monthly_cost: newPlan.monthlyCost,
          members: newPlan.members,
        })
        .select('id')
        .single();
      if (error) {
        setSyncError(error.message);
        throw error;
      }
      newPlan.id = data.id;
    }

    setPlans((currentPlans) => [...currentPlans, newPlan]);
  };

  const updatePlan = async (
    planId: string,
    name: string,
    monthlyCost: number,
    participantNames: string[],
  ) => {
    const plan = plans.find((currentPlan) => currentPlan.id === planId);
    if (!plan) throw new Error('This plan is no longer available.');
    const uniqueNames = getUniqueParticipantNames(participantNames);
    const host = plan.members.find((member) => member.status === 'host') ?? {
      id: `${planId}-host`,
      name: 'You · host',
      status: 'host' as const,
    };
    const participants = uniqueNames.map((memberName, index) => {
      const existingMember = plan.members.find(
        (member) =>
          member.status !== 'host' && member.name.toLowerCase() === memberName.toLowerCase(),
      );
      return existingMember
        ? { ...existingMember, name: memberName }
        : {
            id: `${planId}-member-${Date.now()}-${index}`,
            name: memberName,
            status: 'due' as const,
          };
    });
    const updatedPlan = {
      ...plan,
      name: name.trim(),
      monthlyCost,
      members: [host, ...participants],
    };

    if (cloudConfigured) await persistPlan(updatedPlan);
    setPlans((currentPlans) =>
      currentPlans.map((currentPlan) => currentPlan.id === planId ? updatedPlan : currentPlan),
    );
  };

  return (
    <PlanDataContext.Provider
      value={{
        plans,
        session,
        cloudConfigured,
        authLoading,
        isSyncing,
        syncError,
        signIn,
        signUp,
        signOut,
        addPlan,
        updatePlan,
        toggleContribution,
      }}
    >
      {children}
    </PlanDataContext.Provider>
  );
}

export function usePlanData() {
  const context = useContext(PlanDataContext);
  if (!context) {
    throw new Error('usePlanData must be used within PlanDataProvider');
  }
  return context;
}

export function formatMoney(amount: number) {
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}

export function getShareAmount(plan: SharedPlan) {
  return Math.round((plan.monthlyCost / plan.members.length) * 100) / 100;
}

export function getOutstandingAmount(plans: SharedPlan[]) {
  return plans.reduce(
    (total, plan) =>
      total +
      plan.members.filter((member) => member.status === 'due').length * getShareAmount(plan),
    0,
  );
}

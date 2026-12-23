import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';
import type { Session } from '@supabase/supabase-js';

import { cloudConfigured, supabase } from '../lib/supabase';
import { syncPaymentReminders } from '../lib/payment-reminders';

export type ContributionStatus = 'host' | 'due' | 'received';

export type PlanMember = {
  id: string;
  name: string;
  status: ContributionStatus;
  whatsappNumber?: string;
};

export type MonthlyPayment = {
  memberId: string;
  period: string;
  paidAt: string;
};

export type SharedPlan = {
  id: string;
  name: string;
  monthlyCost: number;
  members: PlanMember[];
  dueDay: number;
  paymentHistory: MonthlyPayment[];
};

type PlanDataContextValue = {
  plans: SharedPlan[];
  session: Session | null;
  cloudConfigured: boolean;
  authLoading: boolean;
  isSyncing: boolean;
  syncError: string | null;
  reminderError: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<boolean>;
  signOut: () => Promise<void>;
  addPlan: (
    name: string,
    monthlyCost: number,
    participantNames: string[],
    whatsappNumbers: Record<string, string>,
    dueDay: number,
  ) => Promise<void>;
  updatePlan: (
    planId: string,
    name: string,
    monthlyCost: number,
    participantNames: string[],
    whatsappNumbers: Record<string, string>,
    dueDay: number,
  ) => Promise<void>;
  toggleContribution: (planId: string, memberId: string) => Promise<void>;
};

const initialPlans: SharedPlan[] = [
  {
    id: 'music',
    name: 'Music family plan',
    monthlyCost: 19.99,
    dueDay: 5,
    paymentHistory: [],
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
    dueDay: 5,
    paymentHistory: [],
    members: [
      { id: 'video-host', name: 'You · host', status: 'host' },
      { id: 'video-riley', name: 'Riley', status: 'received' },
      { id: 'video-casey', name: 'Casey', status: 'due' },
    ],
  },
];

const PlanDataContext = createContext<PlanDataContextValue | null>(null);

function getCurrentPeriod() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Blantyre',
    year: 'numeric',
    month: '2-digit',
  }).formatToParts(new Date());
  const year = parts.find((part) => part.type === 'year')?.value;
  const month = parts.find((part) => part.type === 'month')?.value;
  if (!year || !month) throw new Error('Could not determine the current payment month.');
  return `${year}-${month}`;
}

function withCurrentPeriodStatuses(plan: SharedPlan): SharedPlan {
  const paymentHistory = plan.paymentHistory ?? [];
  const hasHistory = paymentHistory.length > 0;
  const currentPeriod = getCurrentPeriod();
  const migratedLegacyPayments =
    !hasHistory
      ? plan.members
          .filter((member) => member.status === 'received')
          .map((member) => ({
            memberId: member.id,
            period: currentPeriod,
            paidAt: new Date().toISOString(),
          }))
      : [];
  const completeHistory = [...paymentHistory, ...migratedLegacyPayments];

  return {
    ...plan,
    dueDay: plan.dueDay ?? 1,
    paymentHistory: completeHistory,
    members: plan.members.map((member) => ({
      ...member,
      status:
        member.status === 'host'
          ? 'host'
          : completeHistory.some(
                (payment) =>
                  payment.memberId === member.id && payment.period === currentPeriod,
              )
            ? 'received'
            : 'due',
    })),
  };
}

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
  const [plans, setPlans] = useState<SharedPlan[]>(
    cloudConfigured ? [] : initialPlans.map(withCurrentPeriodStatuses),
  );
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(cloudConfigured);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [reminderError, setReminderError] = useState<string | null>(null);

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
      setPlans(initialPlans.map(withCurrentPeriodStatuses));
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
          .select('id, name, monthly_cost, members, due_day, payment_history')
          .eq('owner_id', session.user.id)
          .order('created_at', { ascending: true });
        if (!active) return;
        if (error) {
          setSyncError(error.message);
          setPlans([]);
        } else {
          setPlans(
            data.map((row) =>
              withCurrentPeriodStatuses({
                id: row.id,
                name: row.name,
                monthlyCost: Number(row.monthly_cost),
                members: row.members as PlanMember[],
                dueDay: row.due_day,
                paymentHistory: row.payment_history as MonthlyPayment[],
              }),
            ),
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

  useEffect(() => {
    if (cloudConfigured && (authLoading || !session)) {
      void syncPaymentReminders([], false).catch((error: unknown) =>
        setReminderError(getErrorMessage(error)),
      );
      return;
    }

    void syncPaymentReminders(plans, true)
      .then((scheduled) =>
        setReminderError(
          scheduled === false
            ? 'Payment reminders are off. Allow Planmate notifications in your phone settings.'
            : null,
        ),
      )
      .catch((error: unknown) => setReminderError(getErrorMessage(error)));
  }, [authLoading, cloudConfigured, plans, session]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        setPlans((currentPlans) => currentPlans.map(withCurrentPeriodStatuses));
      }
    });
    return () => subscription.remove();
  }, []);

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
        due_day: plan.dueDay,
        payment_history: plan.paymentHistory,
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
      paymentHistory:
        nextStatus === 'received'
          ? [
              ...plan.paymentHistory.filter(
                (payment) =>
                  payment.memberId !== memberId || payment.period !== getCurrentPeriod(),
              ),
              {
                memberId,
                period: getCurrentPeriod(),
                paidAt: new Date().toISOString(),
              },
            ]
          : plan.paymentHistory.filter(
              (payment) =>
                payment.memberId !== memberId || payment.period !== getCurrentPeriod(),
            ),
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

  const addPlan = async (
    name: string,
    monthlyCost: number,
    participantNames: string[],
    whatsappNumbers: Record<string, string>,
    dueDay: number,
  ) => {
    const localId = `plan-${Date.now()}`;
    const uniqueNames = getUniqueParticipantNames(participantNames);
    const newPlan: SharedPlan = {
      id: localId,
      name: name.trim(),
      monthlyCost,
      dueDay,
      paymentHistory: [],
      members: [
        { id: `${localId}-host`, name: 'You · host', status: 'host' },
        ...uniqueNames.map((memberName, index) => ({
          id: `${localId}-member-${index}`,
          name: memberName,
          status: 'due' as const,
          ...(whatsappNumbers[memberName.toLowerCase()]
            ? { whatsappNumber: whatsappNumbers[memberName.toLowerCase()] }
            : {}),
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
          due_day: newPlan.dueDay,
          members: newPlan.members,
          payment_history: newPlan.paymentHistory,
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
    whatsappNumbers: Record<string, string>,
    dueDay: number,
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
        ? {
            ...existingMember,
            name: memberName,
            ...(whatsappNumbers[memberName.toLowerCase()]
              ? { whatsappNumber: whatsappNumbers[memberName.toLowerCase()] }
              : { whatsappNumber: undefined }),
          }
        : {
            id: `${planId}-member-${Date.now()}-${index}`,
            name: memberName,
            status: 'due' as const,
            ...(whatsappNumbers[memberName.toLowerCase()]
              ? { whatsappNumber: whatsappNumbers[memberName.toLowerCase()] }
              : {}),
          };
    });
    const updatedPlan = {
      ...plan,
      name: name.trim(),
      monthlyCost,
      dueDay,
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
        reminderError,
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

export function getPreviousPaymentPeriods(plan: SharedPlan) {
  const currentPeriod = getCurrentPeriod();
  const periods = new Map<string, string[]>();
  for (const payment of plan.paymentHistory) {
    if (payment.period === currentPeriod) continue;
    const members = periods.get(payment.period) ?? [];
    members.push(
      plan.members.find((member) => member.id === payment.memberId)?.name ?? 'Former participant',
    );
    periods.set(payment.period, members);
  }
  return Array.from(periods, ([period, members]) => ({ period, members }))
    .sort((first, second) => second.period.localeCompare(first.period))
    .slice(0, 3);
}

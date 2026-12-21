import { createContext, useContext, useState, type ReactNode } from 'react';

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
  addPlan: (name: string, monthlyCost: number, participantNames: string[]) => void;
  updatePlan: (planId: string, name: string, monthlyCost: number, participantNames: string[]) => void;
  toggleContribution: (planId: string, memberId: string) => void;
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

export function PlanDataProvider({ children }: { children: ReactNode }) {
  const [plans, setPlans] = useState(initialPlans);

  const toggleContribution = (planId: string, memberId: string) => {
    setPlans((currentPlans) =>
      currentPlans.map((plan) =>
        plan.id !== planId
          ? plan
          : {
              ...plan,
              members: plan.members.map((member) =>
                member.id !== memberId || member.status === 'host'
                  ? member
                  : { ...member, status: member.status === 'due' ? 'received' : 'due' },
              ),
            },
      ),
    );
  };

  const addPlan = (name: string, monthlyCost: number, participantNames: string[]) => {
    const id = `plan-${Date.now()}`;
    const uniqueNames = getUniqueParticipantNames(participantNames);

    setPlans((currentPlans) => [
      ...currentPlans,
      {
        id,
        name: name.trim(),
        monthlyCost,
        members: [
          { id: `${id}-host`, name: 'You · host', status: 'host' },
          ...uniqueNames.map((memberName, index) => ({
            id: `${id}-member-${index}`,
            name: memberName,
            status: 'due' as const,
          })),
        ],
      },
    ]);
  };

  const updatePlan = (
    planId: string,
    name: string,
    monthlyCost: number,
    participantNames: string[],
  ) => {
    const uniqueNames = getUniqueParticipantNames(participantNames);

    setPlans((currentPlans) =>
      currentPlans.map((plan) => {
        if (plan.id !== planId) return plan;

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

        return {
          ...plan,
          name: name.trim(),
          monthlyCost,
          members: [host, ...participants],
        };
      }),
    );
  };

  return (
    <PlanDataContext.Provider value={{ plans, addPlan, updatePlan, toggleContribution }}>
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

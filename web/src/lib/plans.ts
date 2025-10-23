export type PlanId = "free" | "starter" | "pro";

export const plans: Record<
  PlanId,
  { label: string; monthlyLimit: number; amount: number }
> = {
  free: {
    label: "Freemium",
    monthlyLimit: 10,
    amount: 0,
  },
  starter: {
    label: "Starter",
    monthlyLimit: 100,
    amount: 19,
  },
  pro: {
    label: "Pro",
    monthlyLimit: 1000,
    amount: 79,
  },
};

export function getPlanById(planId?: string | null) {
  if (!planId) {
    return plans.free;
  }
  return plans[(planId as PlanId) ?? "free"] ?? plans.free;
}

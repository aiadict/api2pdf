import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { DashboardView } from "@/components/dashboard/dashboard-view";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await currentUser();

  if (!user) {
    redirect("/sign-in");
  }

  const displayName =
    user.firstName ??
    user.username ??
    user.emailAddresses[0]?.emailAddress ??
    "Creator";

  const planId = (user.publicMetadata?.plan as string | null) ?? "free";

  return <DashboardView userName={displayName} planId={planId} />;
}

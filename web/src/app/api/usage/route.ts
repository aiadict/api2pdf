import { auth, clerkClient } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getMonthlyUsage } from "@/lib/documents";
import { getPlanById } from "@/lib/plans";

export async function GET() {
  const { userId } = auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const [usage, user] = await Promise.all([
      getMonthlyUsage(userId),
      clerkClient.users.getUser(userId),
    ]);

    const planId = (user.publicMetadata?.plan as string | null) ?? "starter";
    const plan = getPlanById(planId);

    return NextResponse.json({
      usage,
      plan,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to load usage" },
      { status: 500 },
    );
  }
}

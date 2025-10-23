import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { revokeApiKey } from "@/lib/api-keys";

type Params = {
  params: { id: string };
};

export async function DELETE(_request: Request, { params }: Params) {
  const { userId } = auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await revokeApiKey(userId, params.id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to revoke API key" },
      { status: 500 },
    );
  }
}

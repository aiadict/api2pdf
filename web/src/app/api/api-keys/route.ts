import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { createApiKey, listApiKeys } from "@/lib/api-keys";

export async function GET() {
  const { userId } = auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const keys = await listApiKeys(userId);
    return NextResponse.json({ keys });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to list API keys" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  const { userId } = auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const payload = await request.json().catch(() => ({}));

  try {
    const { record, secret } = await createApiKey(userId, payload);
    return NextResponse.json(
      {
        key: record,
        secret,
        message:
          "Copy this API key now. For security reasons it cannot be shown again.",
      },
      { status: 201 },
    );
  } catch (error) {
    console.error(error);
    const message =
      error instanceof Error ? error.message : "Failed to create API key";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

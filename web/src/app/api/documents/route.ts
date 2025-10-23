import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { listRecentDocuments } from "@/lib/documents";

export async function GET() {
  const { userId } = auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const documents = await listRecentDocuments(userId, 10);
    return NextResponse.json({ documents });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to fetch documents" },
      { status: 500 },
    );
  }
}

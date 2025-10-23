import { auth, clerkClient } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { createDocumentRecord, generationSchema, getMonthlyUsage } from "@/lib/documents";
import { getPlanById } from "@/lib/plans";
import { renderPdf, uploadPdfToStorage } from "@/lib/pdf";
import { markApiKeyUsage, resolveApiKey } from "@/lib/api-keys";
import { getTemplateById } from "@/lib/templates";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  const { userId: sessionUserId } = auth();
  const authorizationHeader = request.headers.get("authorization");
  const apiKeyHeader = authorizationHeader?.startsWith("Bearer ")
    ? authorizationHeader
    : request.headers.get("x-api-key")
    ? `Bearer ${request.headers.get("x-api-key")}`
    : authorizationHeader ?? "";

  const apiKeyResult = sessionUserId
    ? null
    : await resolveApiKey(apiKeyHeader ?? "");

  const userId = sessionUserId ?? apiKeyResult?.userId;

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rawBody = await request.json().catch(() => null);
  if (!rawBody) {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  try {
    const payload = generationSchema.parse(rawBody);
    const template = await getTemplateById(payload.template_id, userId);
    if (!template) {
      return NextResponse.json({ error: "Template not found" }, { status: 404 });
    }

    const [usage, user] = await Promise.all([
      getMonthlyUsage(userId),
      clerkClient.users.getUser(userId),
    ]);

    const planId = (user.publicMetadata?.plan as string | null) ?? "free";
    const plan = getPlanById(planId);

    if (usage >= plan.monthlyLimit) {
      return NextResponse.json(
        {
          error: "Monthly quota exceeded. Upgrade plan to continue.",
          plan,
        },
        { status: 402 },
      );
    }

    const pdfBuffer = await renderPdf(template.html, payload.data);
    const upload = await uploadPdfToStorage(pdfBuffer, userId);
    const documentRecord = await createDocumentRecord(
      userId,
      template,
      upload.signedUrl,
      pdfBuffer.length,
      payload.data,
    );

    if (apiKeyResult) {
      await markApiKeyUsage(apiKeyResult.keyId);
    }

    return NextResponse.json({
      pdf_url: upload.signedUrl,
      document: documentRecord,
      usage: usage + 1,
      plan,
    });
  } catch (error) {
    console.error("PDF generation failed", error);
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json(
      { error: "Unexpected server error" },
      { status: 500 },
    );
  }
}

import { randomUUID } from "node:crypto";
import puppeteer from "puppeteer";
import Mustache from "mustache";
import { appConfig, getRequiredEnv } from "./env";
import { getSupabaseAdmin } from "./supabase";

export async function renderPdf(html: string, data: Record<string, unknown>) {
  const renderedHtml = Mustache.render(html, data);
  const browser = await puppeteer.launch({
    headless: "new",
    args: ["--no-sandbox", "--disable-gpu"],
  });

  try {
    const page = await browser.newPage();
    await page.setContent(renderedHtml, {
      waitUntil: ["networkidle0"],
    });

    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: true,
      margin: {
        top: "20mm",
        bottom: "20mm",
        left: "15mm",
        right: "15mm",
      },
    });

    return pdfBuffer;
  } finally {
    await browser.close();
  }
}

export async function uploadPdfToStorage(
  buffer: Buffer,
  userId: string,
  ttlDays = appConfig.pdfRetentionDays,
) {
  const supabase = getSupabaseAdmin();
  const bucket =
    appConfig.pdfStorageBucket ?? getRequiredEnv("SUPABASE_PDF_BUCKET");
  const fileName = `${userId}/${randomUUID()}.pdf`;
  const { error: uploadError } = await supabase.storage
    .from(bucket)
    .upload(fileName, buffer, {
      contentType: "application/pdf",
      cacheControl: "3600",
      upsert: false,
    });

  if (uploadError) {
    throw uploadError;
  }

  const expiresInSeconds = ttlDays * 24 * 60 * 60;

  const { data: signedUrlData, error: signedUrlError } =
    await supabase.storage
      .from(bucket)
      .createSignedUrl(fileName, expiresInSeconds);

  if (signedUrlError) {
    throw signedUrlError;
  }

  return {
    signedUrl: signedUrlData.signedUrl,
    path: fileName,
  };
}

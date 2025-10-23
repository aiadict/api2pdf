import { endOfMonth, startOfMonth } from "date-fns";
import { z } from "zod";
import {
  PdfDocumentRecord,
  getSupabaseAdmin,
  TemplateRecord,
} from "./supabase";

export const generationSchema = z.object({
  template_id: z.string().min(1),
  data: z.record(z.any()),
});

export async function listRecentDocuments(userId: string, limit = 10) {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("pdf_documents")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    throw error;
  }

  return (data ?? []) as PdfDocumentRecord[];
}

export async function createDocumentRecord(
  userId: string,
  template: TemplateRecord,
  pdfUrl: string,
  sizeBytes: number,
  payload: Record<string, unknown>,
) {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("pdf_documents")
    .insert({
      user_id: userId,
      template_id: template.id,
      pdf_url: pdfUrl,
      size_bytes: sizeBytes,
      data: payload,
    })
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data as PdfDocumentRecord;
}

export async function getMonthlyUsage(
  userId: string,
  referenceDate = new Date(),
) {
  const supabase = getSupabaseAdmin();
  const from = startOfMonth(referenceDate).toISOString();
  const to = endOfMonth(referenceDate).toISOString();
  const { count, error } = await supabase
    .from("pdf_documents")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId)
    .gte("created_at", from)
    .lte("created_at", to);

  if (error) {
    throw error;
  }

  return count ?? 0;
}

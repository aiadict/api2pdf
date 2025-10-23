import { z } from "zod";
import { getSupabaseAdmin, TemplateRecord } from "./supabase";

export const templateSchema = z.object({
  name: z.string().min(3).max(80),
  html: z.string().min(20),
});

export async function listTemplates(userId: string) {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("templates")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return (data ?? []) as TemplateRecord[];
}

export async function createTemplate(userId: string, payload: unknown) {
  const supabase = getSupabaseAdmin();
  const parsed = templateSchema.parse(payload);
  const { data, error } = await supabase
    .from("templates")
    .insert({
      user_id: userId,
      ...parsed,
    })
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data as TemplateRecord;
}

export async function getTemplateById(id: string, userId: string) {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("templates")
    .select("*")
    .eq("id", id)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data as TemplateRecord | null;
}

export async function deleteTemplate(id: string, userId: string) {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase
    .from("templates")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);

  if (error) {
    throw error;
  }
}

import { createClient } from "@supabase/supabase-js";
import { appConfig, getRequiredEnv } from "./env";

let singleton: ReturnType<typeof createClient> | null = null;

export function getSupabaseAdmin() {
  if (singleton) {
    return singleton;
  }

  const url = appConfig.supabaseUrl ?? getRequiredEnv("SUPABASE_URL");
  const serviceRole =
    appConfig.supabaseServiceKey ?? getRequiredEnv("SUPABASE_SERVICE_ROLE_KEY");

  singleton = createClient(url, serviceRole, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  return singleton;
}

export type TemplateRecord = {
  id: string;
  user_id: string;
  name: string;
  html: string;
  created_at: string;
};

export type PdfDocumentRecord = {
  id: string;
  user_id: string;
  template_id: string;
  pdf_url: string;
  data: Record<string, unknown>;
  created_at: string;
  size_bytes: number | null;
};

export type ApiKeyRecord = {
  id: string;
  user_id: string;
  name: string | null;
  key_hash: string;
  last_used_at: string | null;
  created_at: string;
  revoked_at: string | null;
};

import { createHash, randomBytes } from "node:crypto";
import { z } from "zod";
import { ApiKeyRecord, getSupabaseAdmin } from "./supabase";

const keyNameSchema = z
  .string()
  .min(1, "Name is required")
  .max(80, "Name is too long")
  .optional();

export const apiKeyPayloadSchema = z.object({
  name: keyNameSchema,
});

export function generateApiKeyValue() {
  const bytes = randomBytes(24);
  return `pd_${bytes.toString("base64url")}`;
}

function hashKey(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

export async function createApiKey(userId: string, payload: unknown) {
  const supabase = getSupabaseAdmin();
  const parsed = apiKeyPayloadSchema.parse(payload);
  const apiKey = generateApiKeyValue();
  const keyHash = hashKey(apiKey);

  const { data, error } = await supabase
    .from("api_keys")
    .insert({
      user_id: userId,
      key_hash: keyHash,
      name: parsed.name ?? null,
    })
    .select()
    .single();

  if (error) {
    throw error;
  }

  return {
    record: data as ApiKeyRecord,
    secret: apiKey,
  };
}

export async function listApiKeys(userId: string) {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("api_keys")
    .select("*")
    .eq("user_id", userId)
    .is("revoked_at", null)
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return (data ?? []) as ApiKeyRecord[];
}

export async function revokeApiKey(userId: string, id: string) {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase
    .from("api_keys")
    .update({ revoked_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", userId);

  if (error) {
    throw error;
  }
}

export async function resolveApiKey(apiKeyHeader: string) {
  if (!apiKeyHeader?.startsWith("Bearer ")) {
    return null;
  }

  const token = apiKeyHeader.replace("Bearer ", "").trim();
  if (!token) {
    return null;
  }

  const keyHash = hashKey(token);
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("api_keys")
    .select("id, user_id")
    .eq("key_hash", keyHash)
    .is("revoked_at", null)
    .maybeSingle();

  if (error) {
    throw error;
  }

  if (!data) {
    return null;
  }

  return {
    userId: data.user_id,
    keyId: data.id,
    keyHash,
    token,
  };
}

export async function markApiKeyUsage(keyId: string) {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase
    .from("api_keys")
    .update({ last_used_at: new Date().toISOString() })
    .eq("id", keyId);

  if (error) {
    throw error;
  }
}

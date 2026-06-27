import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { serverEnv } from "@/lib/env";
import { randomUUID } from "crypto";

const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_BYTES = 8 * 1024 * 1024;

/** Upload a user image to a private bucket and return its storage path. */
export async function uploadUserImage(userId: string, file: File, folder: string): Promise<string> {
  if (!ALLOWED.has(file.type)) throw new Error("Please upload a JPEG, PNG, or WebP image.");
  if (file.size > MAX_BYTES) throw new Error("Image must be under 8MB.");

  const bucket = serverEnv().SUPABASE_STORAGE_BUCKET;
  const ext = file.type.split("/")[1];
  const path = `${userId}/${folder}/${randomUUID()}.${ext}`;
  const supabase = createSupabaseAdminClient();

  const { error } = await supabase.storage
    .from(bucket)
    .upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw new Error(`Upload failed: ${error.message}`);

  return path;
}

/** Short-lived signed URL so the AI model (and the UI) can read a private image. */
export async function signedUrl(path: string, expiresInSeconds = 300): Promise<string> {
  const bucket = serverEnv().SUPABASE_STORAGE_BUCKET;
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(path, expiresInSeconds);
  if (error || !data) throw new Error("Could not load image.");
  return data.signedUrl;
}

import { supabase } from "./supabase";

export function getBusinessImageUrl(storagePath: string) {
  // storagePath is the object path in the `business-images` bucket.
  // If your bucket is public, this produces a stable public URL.
  const { data } = supabase.storage.from("business-images").getPublicUrl(storagePath);
  return data.publicUrl;
}


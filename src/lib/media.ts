// Store photos and payment QR images in Supabase Storage (public bucket, one folder per store).
import { SUPABASE_URL } from "./supabase/env";

export const MEDIA_BUCKET = "store-media";

/** Public URL for a stored image path, or null when the store hasn't added one. */
export function mediaUrl(path: string | null | undefined): string | null {
  return path ? `${SUPABASE_URL}/storage/v1/object/public/${MEDIA_BUCKET}/${path}` : null;
}

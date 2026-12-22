"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { FormMessage, type FormState } from "@/components/form-message";
import { Icon } from "@/components/icons";
import { MEDIA_BUCKET, mediaUrl } from "@/lib/media";
import { createClient } from "@/lib/supabase/client";
import { setStoreImage } from "./actions";

/** Shrink to a JPEG the bucket accepts. Re-encoding also drops hidden data such as GPS location. */
async function toJpeg(file: File, maxSide: number, quality: number): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not available");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Couldn't convert the image"))), "image/jpeg", quality),
  );
}

export function ImageUpload({ kind, storeId, path }: { kind: "photo" | "qr"; storeId: string; path: string }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<FormState>(null);
  const [pending, start] = useTransition();
  const url = mediaUrl(path);
  const noun = kind === "photo" ? "photo" : "QR code";

  function upload(file: File) {
    start(async () => {
      setState(null);
      let blob: Blob;
      try {
        blob = kind === "photo" ? await toJpeg(file, 1600, 0.82) : await toJpeg(file, 1200, 0.95);
      } catch {
        return setState({ error: "That image couldn't be opened. Use a JPG or PNG." });
      }
      const next = `${storeId}/${kind}-${crypto.randomUUID()}.jpg`;
      const { error } = await createClient().storage.from(MEDIA_BUCKET).upload(next, blob, { contentType: "image/jpeg" });
      if (error) return setState({ error: `Upload failed: ${error.message}` });
      setState(await setStoreImage(kind, next));
      router.refresh();
    });
  }

  function remove() {
    start(async () => {
      setState(await setStoreImage(kind, null));
      router.refresh();
    });
  }

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        tabIndex={-1}
        aria-label={`Choose a ${noun}`}
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = ""; // so the same file can be picked again after an error
          if (file) upload(file);
        }}
      />
      <div
        className={`relative overflow-hidden rounded-[22px] bg-well ${kind === "photo" ? "aspect-video w-full" : "size-44"} ${pending ? "animate-pulse" : ""}`}
      >
        {url ? (
          <Image src={url} alt={kind === "photo" ? "Your store photo" : "Your payment QR code"} fill unoptimized className={kind === "photo" ? "object-cover" : "bg-white object-contain p-4"} />
        ) : (
          <span className="absolute inset-0 grid place-content-center justify-items-center gap-2 p-4 text-center text-sm text-muted">
            <Icon name={kind === "photo" ? "camera" : "qr"} size={30} />
            No {noun} yet
          </span>
        )}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className="btn-secondary" onClick={() => inputRef.current?.click()} disabled={pending}>
          <Icon name="upload" size={16} className="text-brand-700" />
          {pending ? "Saving…" : url ? `Change ${noun}` : `Add ${noun}`}
        </button>
        {url && (
          <button type="button" className="btn-ghost text-red-700 hover:bg-red-50" onClick={remove} disabled={pending}>
            Remove
          </button>
        )}
      </div>
      <div className="mt-2">
        <FormMessage state={state} />
      </div>
    </div>
  );
}

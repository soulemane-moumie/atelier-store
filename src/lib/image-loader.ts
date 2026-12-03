"use client";

import type { ImageLoaderProps } from "next/image";

/**
 * Custom next/image loader (see `images.loaderFile` in next.config.ts).
 *
 * Unsplash serves images through an Imgix CDN that resizes and re-encodes on
 * the fly, so we ask it for the exact width instead of having Next download
 * multi-megabyte originals and resize them itself. Local images (`/…`) are
 * returned unchanged.
 */
export default function imageLoader({ src, width, quality }: ImageLoaderProps) {
  if (src.startsWith("/")) return src;

  const url = new URL(src);
  if (url.hostname === "images.unsplash.com") {
    url.searchParams.set("auto", "format");
    // Keep a crop the source URL already asks for (e.g. detail close-ups).
    if (!url.searchParams.has("fit")) url.searchParams.set("fit", "max");
    url.searchParams.set("w", String(width));
    url.searchParams.set("q", String(quality ?? 75));
  }
  return url.href;
}

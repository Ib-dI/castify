import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Remplace la taille encodée dans les URLs iTunes CDN (ex: 160x160bb → 600x600bb). */
export function upgradeArtwork(url: string | undefined, size = 600): string | undefined {
  if (!url) return undefined
  return url.replace(/\d+x\d+bb/, `${size}x${size}bb`)
}

export function formatDuration(ms: number): string {
  const minutes = Math.floor(ms / 60000)
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  const remaining = minutes % 60
  return remaining > 0
    ? `${hours}h ${String(remaining).padStart(2, "0")}min`
    : `${hours}h`
}

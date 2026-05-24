# Podcast Header Blur Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remplacer le dégradé couleur dominante du `PodcastHeader` par un fond flouté style Pocket Casts (pochette agrandie + floutée en background, overlay adaptatif, texte blanc), et monter l'alpha du player à 0.7.

**Architecture:** Le `PodcastHeader` adopte une structure en couches : `<img>` native floutée en absolu pour le fond, overlay `bg-black/20` ou `bg-black/45` selon `isDark`, puis le contenu (pochette nette + texte blanc) en `relative` par-dessus. L'`AudioPlayer` change uniquement la constante `GRADIENT_ALPHA`.

**Tech Stack:** React 19, Next.js 16 App Router, Tailwind CSS v4, `fast-average-color` (déjà installé).

---

## File Map

| Action | Fichier | Changement |
|--------|---------|------------|
| Modify | `components/PodcastHeader.tsx` | Refonte structurelle complète |
| Modify | `components/AudioPlayer.tsx` | `GRADIENT_ALPHA`: `0.45` → `0.7` |

---

## Task 1: Refonte `PodcastHeader` — fond flouté Pocket Casts

**Files:**
- Modify: `components/PodcastHeader.tsx`

- [ ] **Step 1: Remplacer le fichier entier par le code suivant**

```tsx
"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Image from "next/image"
import { FastAverageColor } from "fast-average-color"
import type { Podcast } from "@/lib/getPodcast"

interface PodcastHeaderProps {
  podcast: Podcast
}

const fac = new FastAverageColor()

export function PodcastHeader({ podcast }: PodcastHeaderProps) {
  const [isDark, setIsDark] = useState<boolean | null>(null)
  const mountedRef = useRef(true)
  const wrapperRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    mountedRef.current = true
    return () => { mountedRef.current = false }
  }, [])

  const extractColor = useCallback((img: HTMLImageElement) => {
    fac
      .getColorAsync(img)
      .then((color) => {
        if (!mountedRef.current) return
        setIsDark(color.isDark)
      })
      .catch((err) => {
        if (process.env.NODE_ENV === "development") {
          console.warn("[PodcastHeader] color extraction failed", err)
        }
      })
  }, [])

  // Reset on podcast change; handle images already in cache
  useEffect(() => {
    setIsDark(null)
    const img = wrapperRef.current?.querySelector(
      "img[aria-hidden]"
    ) as HTMLImageElement | null
    if (img?.complete && img.naturalWidth > 0) {
      extractColor(img)
    }
  }, [podcast.collectionId, extractColor])

  const handleBlurLoad = useCallback(
    (e: React.SyntheticEvent<HTMLImageElement>) => {
      extractColor(e.currentTarget)
    },
    [extractColor]
  )

  const artworkSrc = podcast.artworkUrl600 ?? podcast.artworkUrl100

  // Stronger overlay on light artwork (isDark=false) to keep white text readable
  const overlayOpacity = isDark === false ? "bg-black/45" : "bg-black/20"

  return (
    <div ref={wrapperRef} className="relative overflow-hidden rounded-xl">
      {/* Blurred background — native img to avoid next/image wrapper constraints */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={artworkSrc}
        alt=""
        aria-hidden="true"
        crossOrigin="anonymous"
        onLoad={handleBlurLoad}
        className="absolute inset-0 h-full w-full scale-125 object-cover blur-[40px]"
      />

      {/* Contrast overlay */}
      <div className={`absolute inset-0 ${overlayOpacity}`} />

      {/* Fade bottom edge into page background */}
      <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-b from-transparent to-background" />

      {/* Content */}
      <div className="relative flex items-start gap-4 p-4 text-white">
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl shadow-lg">
          <Image
            src={artworkSrc}
            alt={podcast.collectionName}
            fill
            sizes="96px"
            className="object-cover"
            crossOrigin="anonymous"
          />
        </div>
        <div className="min-w-0">
          <h1 className="text-xl font-bold leading-tight">
            {podcast.collectionName}
          </h1>
          <p className="mt-1 text-sm text-white/70">{podcast.artistName}</p>
          {podcast.primaryGenreName && (
            <span className="mt-2 inline-block rounded-full bg-white/20 px-2.5 py-0.5 text-xs text-white">
              {podcast.primaryGenreName}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Vérifier TypeScript**

```bash
cd E:\Cortex\Castify\castify-next && pnpm exec tsc --noEmit 2>&1 | grep -v "getPodcast.test"
```

Résultat attendu : aucune erreur dans `PodcastHeader.tsx`.

- [ ] **Step 3: Vérifier les tests**

```bash
pnpm test
```

Résultat attendu : `7 passed (7)` — les tests Vitest couvrent `lib/getPodcast.ts`, pas les composants.

- [ ] **Step 4: Commit**

```bash
git add components/PodcastHeader.tsx
git commit -m "feat: PodcastHeader fond flouté style Pocket Casts avec texte blanc adaptatif"
```

---

## Task 2: `AudioPlayer` — monter `GRADIENT_ALPHA` à 0.7

**Files:**
- Modify: `components/AudioPlayer.tsx` (ligne 9 uniquement)

- [ ] **Step 1: Changer la constante**

Dans `components/AudioPlayer.tsx`, ligne 9, remplacer :

```ts
const GRADIENT_ALPHA = 0.45
```

par :

```ts
const GRADIENT_ALPHA = 0.7
```

Aucun autre changement dans ce fichier.

- [ ] **Step 2: Vérifier les tests**

```bash
pnpm test
```

Résultat attendu : `7 passed (7)`.

- [ ] **Step 3: Commit**

```bash
git add components/AudioPlayer.tsx
git commit -m "feat: AudioPlayer gradient alpha 0.45 → 0.7 pour plus de présence visuelle"
```

# Dominant Color Gradient Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Extract the dominant color from podcast artwork and apply a color-matched gradient background to the AudioPlayer bar and the podcast page header.

**Architecture:** `fast-average-color` runs client-side on `onLoad` of the artwork `<Image>`. For the AudioPlayer, the gradient is applied via inline `backgroundImage` style on the existing bar, reset on episode change. For the podcast page header, a new `PodcastHeader` Client Component encapsulates the artwork + metadata + color extraction, replacing the inline JSX in the Server Component page.

**Tech Stack:** `fast-average-color` (npm), React `useState`/`useEffect`, Next.js `Image` with `crossOrigin="anonymous"`, CSS `backgroundImage` + `bg-card` layering.

---

## File Map

| Action | File | Responsibility |
|--------|------|----------------|
| Create | `components/PodcastHeader.tsx` | Client Component — podcast header with artwork, metadata, dominant-color gradient |
| Modify | `components/AudioPlayer.tsx` | Add color extraction + gradient overlay on the fixed player bar |
| Modify | `app/podcast/[id]/page.tsx` | Replace inline header JSX with `<PodcastHeader podcast={podcast} />` |
| Install | `package.json` + `pnpm-lock.yaml` | Add `fast-average-color` dependency |

---

## Task 1: Install `fast-average-color`

**Files:**
- Modify: `package.json`

- [ ] **Step 1: Install the package**

```bash
pnpm add fast-average-color
```

Expected output: `+ fast-average-color X.X.X` in the dependency list.

- [ ] **Step 2: Verify the type declarations are included**

```bash
pnpm list fast-average-color
```

`fast-average-color` ships its own TypeScript types — no `@types/` package needed.

- [ ] **Step 3: Commit**

```bash
git add package.json pnpm-lock.yaml
git commit -m "chore: add fast-average-color for dominant color extraction"
```

---

## Task 2: Create `PodcastHeader` Client Component

**Files:**
- Create: `components/PodcastHeader.tsx`

This component receives a `Podcast` object, renders the artwork + metadata, and on artwork load extracts the dominant color to apply a top-to-bottom gradient.

- [ ] **Step 1: Create the file**

```tsx
// components/PodcastHeader.tsx
"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { FastAverageColor } from "fast-average-color"
import type { Podcast } from "@/lib/getPodcast"

interface Props {
  podcast: Podcast
}

const fac = new FastAverageColor()

export function PodcastHeader({ podcast }: Props) {
  const [gradientColor, setGradientColor] = useState<string | null>(null)

  useEffect(() => {
    setGradientColor(null)
  }, [podcast.collectionId])

  function handleLoad(e: React.SyntheticEvent<HTMLImageElement>) {
    fac
      .getColorAsync(e.currentTarget)
      .then((color) => {
        const [r, g, b] = color.value
        setGradientColor(`rgba(${r}, ${g}, ${b}, 0.45)`)
      })
      .catch(() => {})
  }

  return (
    <div
      className="flex items-start gap-4 rounded-xl p-4 transition-all duration-700"
      style={
        gradientColor
          ? { backgroundImage: `linear-gradient(to bottom, ${gradientColor}, transparent)` }
          : undefined
      }
    >
      {podcast.artworkUrl600 && (
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl shadow">
          <Image
            src={podcast.artworkUrl600}
            alt={podcast.collectionName}
            fill
            sizes="96px"
            className="object-cover"
            crossOrigin="anonymous"
            onLoad={handleLoad}
          />
        </div>
      )}
      <div className="min-w-0">
        <h1 className="text-xl font-bold leading-tight">{podcast.collectionName}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{podcast.artistName}</p>
        {podcast.primaryGenreName && (
          <span className="mt-2 inline-block rounded-full bg-muted px-2.5 py-0.5 text-xs">
            {podcast.primaryGenreName}
          </span>
        )}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
pnpm build 2>&1 | head -30
```

Expected: no type errors on `PodcastHeader.tsx`.

- [ ] **Step 3: Commit**

```bash
git add components/PodcastHeader.tsx
git commit -m "feat: PodcastHeader client component with dominant-color gradient"
```

---

## Task 3: Wire `PodcastHeader` into the podcast page

**Files:**
- Modify: `app/podcast/[id]/page.tsx`

Replace the inline header block (lines 32–53) with the new `PodcastHeader` component.

- [ ] **Step 1: Update the import and JSX**

Replace the entire file content with:

```tsx
import { notFound } from "next/navigation"
import { fetchPodcastWithEpisodes } from "@/lib/getPodcast"
import { SearchBar } from "@/components/SearchBar"
import { EpisodeList } from "@/components/EpisodeList"
import { PodcastHeader } from "@/components/PodcastHeader"

interface Props {
  params: Promise<{ id: string }>
}

export default async function PodcastPage({ params }: Props) {
  const { id } = await params
  const podcastId = Number(id)

  if (isNaN(podcastId)) notFound()

  let data: Awaited<ReturnType<typeof fetchPodcastWithEpisodes>>
  try {
    data = await fetchPodcastWithEpisodes(podcastId)
  } catch {
    notFound()
  }

  const { podcast, episodes } = data
  const items = episodes.map((ep) => ({ episode: ep, podcast }))

  return (
    <div className="flex flex-col gap-6">
      <SearchBar />
      <PodcastHeader podcast={podcast} />
      {items.length === 0 ? (
        <p className="text-center text-muted-foreground">Aucun épisode disponible</p>
      ) : (
        <section>
          <h2 className="mb-2 text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Épisodes ({items.length})
          </h2>
          <EpisodeList items={items} />
        </section>
      )}
    </div>
  )
}
```

- [ ] **Step 2: Start dev server and open a podcast page**

```bash
pnpm dev
```

Navigate to `http://localhost:3000/podcast/<any-id>`. Verify:
- Header renders with artwork, title, artist, genre badge
- After a brief moment, a gradient appears behind the header fading downward
- The gradient color matches the artwork

- [ ] **Step 3: Commit**

```bash
git add app/podcast/[id]/page.tsx
git commit -m "feat: use PodcastHeader on podcast page for dominant-color gradient"
```

---

## Task 4: Add dominant-color gradient to `AudioPlayer`

**Files:**
- Modify: `components/AudioPlayer.tsx`

On each new episode, reset the gradient color, then re-extract when the artwork image loads.

- [ ] **Step 1: Update `AudioPlayer.tsx`**

```tsx
"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { FastAverageColor } from "fast-average-color"
import { usePlayer } from "./PlayerProvider"

const fac = new FastAverageColor()

export function AudioPlayer() {
  const { episode, podcast, audioRef, setIsPlaying } = usePlayer()
  const [gradientColor, setGradientColor] = useState<string | null>(null)

  useEffect(() => {
    setGradientColor(null)
  }, [episode?.trackId])

  function handleArtworkLoad(e: React.SyntheticEvent<HTMLImageElement>) {
    fac
      .getColorAsync(e.currentTarget)
      .then((color) => {
        const [r, g, b] = color.value
        setGradientColor(`rgba(${r}, ${g}, ${b}, 0.45)`)
      })
      .catch(() => {})
  }

  if (!episode) return null

  const artwork =
    episode.artworkUrl160 ??
    episode.artworkUrl100 ??
    podcast?.artworkUrl100

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-50 border-t bg-card shadow-xl transition-all duration-700"
      style={
        gradientColor
          ? { backgroundImage: `linear-gradient(to right, ${gradientColor}, transparent)` }
          : undefined
      }
    >
      <div className="mx-auto flex max-w-225 items-center gap-3 p-3">
        {artwork && (
          <Image
            src={artwork}
            alt={episode.trackName}
            width={48}
            height={48}
            className="shrink-0 rounded"
            crossOrigin="anonymous"
            onLoad={handleArtworkLoad}
          />
        )}
        <div className="hidden min-w-0 flex-1 sm:block">
          <p className="line-clamp-1 text-sm font-medium">{episode.trackName}</p>
          <p className="line-clamp-1 text-xs text-muted-foreground">
            {podcast?.collectionName}
          </p>
        </div>
        <audio
          key={episode.trackId}
          ref={audioRef}
          src={episode.episodeUrl}
          autoPlay
          controls
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onEnded={() => setIsPlaying(false)}
          className="h-10 flex-1"
        />
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Test in the browser**

With `pnpm dev` running, play any episode. Verify:
- The player bar background shifts to a gradient matching the artwork color (left side colored, right side fades to the card background)
- Switching to a different episode resets the gradient, then re-applies the new color
- On mobile (< `sm` breakpoint), the gradient still appears even though the text is hidden

- [ ] **Step 3: Commit**

```bash
git add components/AudioPlayer.tsx
git commit -m "feat: dominant-color gradient on AudioPlayer bar"
```

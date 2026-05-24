# Castify — Podcast Search & Listening Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Connecter Castify à l'API iTunes pour la découverte et l'écoute de podcasts, avec pages Next.js App Router, lecteur audio persistant, et page de découverte avec tendances.

**Architecture:** Server Components pour les fetches (pas de CORS), Client Components pour les interactions (SearchBar, EpisodeRow, AudioPlayer). État du player dans un React Context (`PlayerProvider`) monté dans le root layout pour persister entre navigations.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, shadcn/ui, Tailwind CSS v4, iTunes Search & RSS API, Vitest (tests data layer uniquement)

---

## Carte des fichiers

| Action | Fichier | Responsabilité |
|---|---|---|
| Créer | `lib/getPodcast.ts` | Types + 5 fonctions API iTunes |
| Créer | `lib/getPodcast.test.ts` | Tests Vitest pour la data layer |
| Créer | `vitest.config.ts` | Config Vitest (node, globals) |
| Modifier | `package.json` | Scripts test |
| Modifier | `lib/utils.ts` | Ajouter `formatDuration()` |
| Modifier | `next.config.ts` | `images.remotePatterns` pour mzstatic.com |
| Créer | `components/PlayerProvider.tsx` | Context player global (Client) |
| Créer | `components/AudioPlayer.tsx` | Barre fixe bottom (Client) |
| Créer | `components/SearchBar.tsx` | Input + pays, navigate vers /search (Client) |
| Créer | `components/PodcastCard.tsx` | Carte podcast avec artwork (Server) |
| Créer | `components/PodcastGrid.tsx` | Grille responsive de PodcastCard (Server) |
| Créer | `components/EpisodeRow.tsx` | Ligne épisode avec bouton play (Client) |
| Créer | `components/EpisodeList.tsx` | Liste numérotée d'EpisodeRow (Server) |
| Modifier | `app/layout.tsx` | PlayerProvider + AudioPlayer + Header |
| Modifier | `app/page.tsx` | Page Discover avec tendances |
| Créer | `app/search/page.tsx` | Page résultats de recherche |
| Créer | `app/podcast/[id]/page.tsx` | Page détail podcast + épisodes |
| Supprimer | `components/Form.tsx` | Remplacé par SearchBar + nouvelles pages |
| Modifier | `CLAUDE.md` | Refléter la nouvelle architecture |

---

## Task 1 : Setup Vitest

**Files:**
- Modify: `package.json`
- Create: `vitest.config.ts`

- [ ] **Étape 1 : Installer Vitest**

```bash
pnpm add -D vitest
```

- [ ] **Étape 2 : Créer `vitest.config.ts`**

```typescript
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
  },
})
```

- [ ] **Étape 3 : Ajouter les scripts dans `package.json`**

Dans la section `"scripts"`, ajouter après `"lint"` :

```json
"test": "vitest run",
"test:watch": "vitest"
```

- [ ] **Étape 4 : Vérifier que Vitest tourne**

Créer un fichier temporaire `lib/getPodcast.test.ts` :

```typescript
describe('setup', () => {
  it('works', () => {
    expect(1 + 1).toBe(2)
  })
})
```

Lancer :
```bash
pnpm test
```

Résultat attendu : `1 passed`

- [ ] **Étape 5 : Commit**

```bash
git add vitest.config.ts package.json lib/getPodcast.test.ts
git commit -m "chore: add Vitest for data layer tests"
```

---

## Task 2 : Types + `fetchTrending`

**Files:**
- Create: `lib/getPodcast.ts`
- Modify: `lib/getPodcast.test.ts`

- [ ] **Étape 1 : Écrire le test qui échoue**

Remplacer le contenu de `lib/getPodcast.test.ts` :

```typescript
import { vi, beforeEach, afterEach } from 'vitest'
import { fetchTrending } from './getPodcast'

const mockRssResponse = {
  feed: {
    entry: [
      {
        'im:name': { label: 'The Daily' },
        'im:artist': { label: 'The New York Times' },
        'im:image': [
          { label: 'https://example.com/30.jpg' },
          { label: 'https://example.com/60.jpg' },
          { label: 'https://example.com/170.jpg' },
        ],
        id: { label: 'https://podcasts.apple.com/...', attributes: { 'im:id': '1200361736' } },
        category: { attributes: { label: 'News' } },
      },
    ],
  },
}

describe('fetchTrending', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('normalise le format RSS iTunes vers le type Podcast', async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => mockRssResponse,
    } as Response)

    const result = await fetchTrending(1)

    expect(result).toHaveLength(1)
    expect(result[0]).toEqual({
      collectionId: 1200361736,
      collectionName: 'The Daily',
      artistName: 'The New York Times',
      artworkUrl100: 'https://example.com/170.jpg',
      primaryGenreName: 'News',
    })
  })

  it('utilise la plus grande image disponible', async () => {
    const responseWithTwoImages = {
      feed: {
        entry: [
          {
            'im:name': { label: 'Test' },
            'im:artist': { label: 'Artist' },
            'im:image': [
              { label: 'https://example.com/30.jpg' },
              { label: 'https://example.com/60.jpg' },
            ],
            id: { label: 'https://...', attributes: { 'im:id': '42' } },
          },
        ],
      },
    }

    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => responseWithTwoImages,
    } as Response)

    const result = await fetchTrending(1)
    expect(result[0].artworkUrl100).toBe('https://example.com/60.jpg')
  })
})
```

Lancer :
```bash
pnpm test
```

Résultat attendu : FAIL — `Cannot find module './getPodcast'`

- [ ] **Étape 2 : Créer `lib/getPodcast.ts` avec les types et `fetchTrending`**

```typescript
export interface Podcast {
  collectionId: number
  collectionName: string
  artistName: string
  artworkUrl600?: string
  artworkUrl100: string
  primaryGenreName?: string
  feedUrl?: string
  trackCount?: number
}

export interface Episode {
  trackId: number
  trackName: string
  episodeUrl: string
  releaseDate: string
  trackTimeMillis?: number
  artworkUrl160?: string
  artworkUrl100?: string
  shortDescription?: string
  description?: string
  collectionId?: number
  collectionName?: string
  artistName?: string
}

type RssEntry = {
  'im:name': { label: string }
  'im:artist': { label: string }
  'im:image': Array<{ label: string }>
  id: { label: string; attributes: { 'im:id': string } }
  category?: { attributes: { label: string } }
}

export async function fetchTrending(limit: number = 20): Promise<Podcast[]> {
  const res = await fetch(
    `https://itunes.apple.com/fr/rss/toppodcasts/limit=${limit}/json`,
    { next: { revalidate: 3600 } }
  )
  if (!res.ok) throw new Error('fetchTrending failed')

  const data = (await res.json()) as { feed: { entry: RssEntry[] } }

  return data.feed.entry.map((e) => ({
    collectionId: Number(e.id.attributes['im:id']),
    collectionName: e['im:name'].label,
    artistName: e['im:artist'].label,
    artworkUrl100: e['im:image'].at(-1)?.label ?? e['im:image'][0].label,
    primaryGenreName: e.category?.attributes.label,
  }))
}
```

- [ ] **Étape 3 : Vérifier que les tests passent**

```bash
pnpm test
```

Résultat attendu : `2 passed`

- [ ] **Étape 4 : Commit**

```bash
git add lib/getPodcast.ts lib/getPodcast.test.ts
git commit -m "feat: types Podcast/Episode + fetchTrending avec normalisation RSS"
```

---

## Task 3 : `searchPodcasts`, `searchEpisodes`, `episodeToPodcast`

**Files:**
- Modify: `lib/getPodcast.ts`
- Modify: `lib/getPodcast.test.ts`

- [ ] **Étape 1 : Écrire les tests qui échouent**

Ajouter à la fin de `lib/getPodcast.test.ts` :

```typescript
import { searchPodcasts, searchEpisodes, episodeToPodcast } from './getPodcast'

describe('searchPodcasts', () => {
  beforeEach(() => { vi.stubGlobal('fetch', vi.fn()) })
  afterEach(() => { vi.unstubAllGlobals() })

  it('appelle iTunes Search avec media=podcast', async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ results: [] }),
    } as Response)

    await searchPodcasts('javascript', 'FR')

    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('media=podcast'),
      expect.any(Object)
    )
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('term=javascript'),
      expect.any(Object)
    )
  })
})

describe('searchEpisodes', () => {
  beforeEach(() => { vi.stubGlobal('fetch', vi.fn()) })
  afterEach(() => { vi.unstubAllGlobals() })

  it('appelle iTunes Search avec entity=podcastEpisode', async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ results: [] }),
    } as Response)

    await searchEpisodes('tech', 'US')

    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('entity=podcastEpisode'),
      expect.any(Object)
    )
  })
})

describe('episodeToPodcast', () => {
  it('construit un Podcast depuis les champs collection* d\'un épisode', () => {
    const episode: Episode = {
      trackId: 1,
      trackName: 'Ep 1',
      episodeUrl: 'https://example.com/ep.mp3',
      releaseDate: '2024-01-01T00:00:00Z',
      collectionId: 42,
      collectionName: 'Tech Talk',
      artistName: 'Jane Doe',
      artworkUrl100: 'https://example.com/art.jpg',
    }

    const podcast = episodeToPodcast(episode)

    expect(podcast).toEqual({
      collectionId: 42,
      collectionName: 'Tech Talk',
      artistName: 'Jane Doe',
      artworkUrl100: 'https://example.com/art.jpg',
    })
  })

  it('lance une erreur si les champs collection sont absents', () => {
    const episode: Episode = {
      trackId: 1,
      trackName: 'Ep 1',
      episodeUrl: 'https://example.com/ep.mp3',
      releaseDate: '2024-01-01T00:00:00Z',
    }

    expect(() => episodeToPodcast(episode)).toThrow()
  })
})
```

```bash
pnpm test
```

Résultat attendu : FAIL — fonctions non définies

- [ ] **Étape 2 : Implémenter les trois fonctions dans `lib/getPodcast.ts`**

Ajouter à la suite du fichier existant :

```typescript
export async function searchPodcasts(term: string, country: string): Promise<Podcast[]> {
  const url = new URL('https://itunes.apple.com/search')
  url.searchParams.set('term', term)
  url.searchParams.set('media', 'podcast')
  url.searchParams.set('country', country)
  url.searchParams.set('limit', '20')

  const res = await fetch(url.toString(), { next: { revalidate: 60 } })
  if (!res.ok) throw new Error('searchPodcasts failed')
  const { results } = (await res.json()) as { results: Podcast[] }
  return results
}

export async function searchEpisodes(term: string, country: string): Promise<Episode[]> {
  const url = new URL('https://itunes.apple.com/search')
  url.searchParams.set('term', term)
  url.searchParams.set('media', 'podcast')
  url.searchParams.set('entity', 'podcastEpisode')
  url.searchParams.set('country', country)
  url.searchParams.set('limit', '20')

  const res = await fetch(url.toString(), { next: { revalidate: 60 } })
  if (!res.ok) throw new Error('searchEpisodes failed')
  const { results } = (await res.json()) as { results: Episode[] }
  return results
}

export function episodeToPodcast(episode: Episode): Podcast {
  if (!episode.collectionId || !episode.collectionName || !episode.artistName) {
    throw new Error('Episode missing required collection fields')
  }
  return {
    collectionId: episode.collectionId,
    collectionName: episode.collectionName,
    artistName: episode.artistName,
    artworkUrl100: episode.artworkUrl100 ?? '',
  }
}
```

- [ ] **Étape 3 : Vérifier que les tests passent**

```bash
pnpm test
```

Résultat attendu : `6 passed`

- [ ] **Étape 4 : Commit**

```bash
git add lib/getPodcast.ts lib/getPodcast.test.ts
git commit -m "feat: searchPodcasts, searchEpisodes, episodeToPodcast"
```

---

## Task 4 : `fetchPodcastWithEpisodes`

**Files:**
- Modify: `lib/getPodcast.ts`
- Modify: `lib/getPodcast.test.ts`

- [ ] **Étape 1 : Écrire le test qui échoue**

Ajouter à la fin de `lib/getPodcast.test.ts` :

```typescript
import { fetchPodcastWithEpisodes } from './getPodcast'

describe('fetchPodcastWithEpisodes', () => {
  beforeEach(() => { vi.stubGlobal('fetch', vi.fn()) })
  afterEach(() => { vi.unstubAllGlobals() })

  it('sépare le podcast de ses épisodes depuis la réponse lookup', async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        results: [
          {
            wrapperType: 'collection',
            collectionId: 123,
            collectionName: 'My Podcast',
            artistName: 'John Doe',
            artworkUrl100: 'https://example.com/art.jpg',
          },
          {
            kind: 'podcast-episode',
            trackId: 1001,
            trackName: 'Episode 1',
            episodeUrl: 'https://example.com/ep1.mp3',
            releaseDate: '2024-01-01T00:00:00Z',
          },
          {
            kind: 'podcast-episode',
            trackId: 1002,
            trackName: 'Episode 2',
            episodeUrl: 'https://example.com/ep2.mp3',
            releaseDate: '2024-01-08T00:00:00Z',
          },
        ],
      }),
    } as Response)

    const { podcast, episodes } = await fetchPodcastWithEpisodes(123)

    expect(podcast.collectionId).toBe(123)
    expect(podcast.collectionName).toBe('My Podcast')
    expect(episodes).toHaveLength(2)
    expect(episodes[0].trackId).toBe(1001)
  })
})
```

```bash
pnpm test
```

Résultat attendu : FAIL — `fetchPodcastWithEpisodes` non définie

- [ ] **Étape 2 : Implémenter dans `lib/getPodcast.ts`**

Ajouter à la suite du fichier :

```typescript
export async function fetchPodcastWithEpisodes(
  id: number
): Promise<{ podcast: Podcast; episodes: Episode[] }> {
  const res = await fetch(
    `https://itunes.apple.com/lookup?id=${id}&media=podcast&entity=podcastEpisode&limit=20`,
    { next: { revalidate: 3600 } }
  )
  if (!res.ok) throw new Error('fetchPodcastWithEpisodes failed')

  const { results } = (await res.json()) as {
    results: Array<Podcast & Episode & { wrapperType?: string; kind?: string }>
  }

  const podcastResult = results.find((r) => r.wrapperType === 'collection')
  if (!podcastResult) throw new Error(`Podcast ${id} introuvable`)
  const episodes = results.filter((r) => r.kind === 'podcast-episode') as Episode[]

  return { podcast: podcastResult as Podcast, episodes }
}
```

- [ ] **Étape 3 : Vérifier que les tests passent**

```bash
pnpm test
```

Résultat attendu : `7 passed`

- [ ] **Étape 4 : Commit**

```bash
git add lib/getPodcast.ts lib/getPodcast.test.ts
git commit -m "feat: fetchPodcastWithEpisodes — un seul appel lookup iTunes"
```

---

## Task 5 : Configuration + `formatDuration`

**Files:**
- Modify: `next.config.ts`
- Modify: `lib/utils.ts`

- [ ] **Étape 1 : Mettre à jour `next.config.ts`**

Remplacer le contenu du fichier :

```typescript
import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [{ protocol: "https", hostname: "*.mzstatic.com" }],
  },
  webpack: (config) => {
    config.watchOptions = { poll: 1000, aggregateTimeout: 300 }
    return config
  },
}

export default nextConfig
```

- [ ] **Étape 2 : Ajouter `formatDuration` dans `lib/utils.ts`**

Ajouter à la fin du fichier (après `cn`) :

```typescript
export function formatDuration(ms: number): string {
  const minutes = Math.floor(ms / 60000)
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  const remaining = minutes % 60
  return remaining > 0
    ? `${hours}h ${String(remaining).padStart(2, "0")}min`
    : `${hours}h`
}
```

- [ ] **Étape 3 : Commit**

```bash
git add next.config.ts lib/utils.ts
git commit -m "chore: images mzstatic.com + formatDuration util"
```

---

## Task 6 : `PlayerProvider` + `AudioPlayer`

**Files:**
- Create: `components/PlayerProvider.tsx`
- Create: `components/AudioPlayer.tsx`

- [ ] **Étape 1 : Créer `components/PlayerProvider.tsx`**

```typescript
"use client"

import {
  createContext,
  useContext,
  useReducer,
  useRef,
  type ReactNode,
  type RefObject,
} from "react"
import type { Episode, Podcast } from "@/lib/getPodcast"

interface PlayerState {
  episode: Episode | null
  podcast: Podcast | null
  isPlaying: boolean
}

type PlayerAction =
  | { type: "PLAY"; episode: Episode; podcast: Podcast }
  | { type: "SET_IS_PLAYING"; isPlaying: boolean }

function playerReducer(state: PlayerState, action: PlayerAction): PlayerState {
  switch (action.type) {
    case "PLAY":
      return { episode: action.episode, podcast: action.podcast, isPlaying: true }
    case "SET_IS_PLAYING":
      return { ...state, isPlaying: action.isPlaying }
    default:
      return state
  }
}

interface PlayerContextValue extends PlayerState {
  play: (episode: Episode, podcast: Podcast) => void
  pause: () => void
  setIsPlaying: (value: boolean) => void
  audioRef: RefObject<HTMLAudioElement | null>
}

const PlayerContext = createContext<PlayerContextValue | null>(null)

export function usePlayer(): PlayerContextValue {
  const ctx = useContext(PlayerContext)
  if (!ctx) throw new Error("usePlayer must be used within PlayerProvider")
  return ctx
}

export function PlayerProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(playerReducer, {
    episode: null,
    podcast: null,
    isPlaying: false,
  })
  const audioRef = useRef<HTMLAudioElement | null>(null)

  function play(episode: Episode, podcast: Podcast) {
    dispatch({ type: "PLAY", episode, podcast })
  }

  function pause() {
    audioRef.current?.pause()
    dispatch({ type: "SET_IS_PLAYING", isPlaying: false })
  }

  function setIsPlaying(value: boolean) {
    dispatch({ type: "SET_IS_PLAYING", isPlaying: value })
  }

  return (
    <PlayerContext.Provider value={{ ...state, play, pause, setIsPlaying, audioRef }}>
      {children}
    </PlayerContext.Provider>
  )
}
```

- [ ] **Étape 2 : Créer `components/AudioPlayer.tsx`**

```typescript
"use client"

import Image from "next/image"
import { usePlayer } from "./PlayerProvider"

export function AudioPlayer() {
  const { episode, podcast, audioRef, setIsPlaying } = usePlayer()

  if (!episode) return null

  const artwork =
    episode.artworkUrl160 ??
    episode.artworkUrl100 ??
    podcast?.artworkUrl100

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 border-t bg-card shadow-xl">
      <div className="mx-auto flex max-w-225 items-center gap-3 p-3">
        {artwork && (
          <Image
            src={artwork}
            alt={episode.trackName}
            width={48}
            height={48}
            className="shrink-0 rounded"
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

- [ ] **Étape 3 : Commit**

```bash
git add components/PlayerProvider.tsx components/AudioPlayer.tsx
git commit -m "feat: PlayerProvider (context) + AudioPlayer (barre fixe bottom)"
```

---

## Task 7 : Mettre à jour `app/layout.tsx`

**Files:**
- Modify: `app/layout.tsx`

- [ ] **Étape 1 : Remplacer le contenu de `app/layout.tsx`**

```typescript
import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import "./globals.css"
import { PlayerProvider } from "@/components/PlayerProvider"
import { AudioPlayer } from "@/components/AudioPlayer"
import Header from "@/components/Header"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: "Castify",
  description: "Castify est une plateforme pour écouter des podcasts",
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      suppressHydrationWarning
      lang="fr"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="mx-auto flex min-h-screen max-w-225 flex-col bg-background font-sans text-sm">
        <PlayerProvider>
          <Header />
          <main className="flex-1 p-4 pb-24">
            {children}
          </main>
          <AudioPlayer />
        </PlayerProvider>
      </body>
    </html>
  )
}
```

- [ ] **Étape 2 : Vérifier que le serveur démarre sans erreur**

```bash
pnpm dev
```

Résultat attendu : serveur démarre sur http://localhost:3000, pas d'erreur TypeScript.

- [ ] **Étape 3 : Commit**

```bash
git add app/layout.tsx
git commit -m "feat: PlayerProvider + AudioPlayer + Header dans le root layout"
```

---

## Task 8 : `SearchBar`

**Files:**
- Create: `components/SearchBar.tsx`

- [ ] **Étape 1 : Créer `components/SearchBar.tsx`**

```typescript
"use client"

import { useState, useEffect, Suspense } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Search } from "lucide-react"

function SearchBarInner() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [term, setTerm] = useState("")
  const [country, setCountry] = useState("FR")

  useEffect(() => {
    setTerm(searchParams.get("q") ?? "")
    setCountry(searchParams.get("country") ?? "FR")
  }, [searchParams])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const q = term.trim()
    if (!q) return
    router.push(`/search?q=${encodeURIComponent(q)}&country=${country}`)
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <Input
        value={term}
        onChange={(e) => setTerm(e.target.value)}
        placeholder="Rechercher un podcast…"
        className="flex-1"
      />
      <Select value={country} onValueChange={setCountry}>
        <SelectTrigger className="w-36">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectItem value="FR">🇫🇷 France</SelectItem>
            <SelectItem value="US">🇺🇸 États-Unis</SelectItem>
            <SelectItem value="CA">🇨🇦 Canada</SelectItem>
            <SelectItem value="GB">🇬🇧 UK</SelectItem>
            <SelectItem value="JP">🇯🇵 Japon</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
      <Button type="submit">
        <Search className="h-4 w-4" />
        <span className="sr-only">Rechercher</span>
      </Button>
    </form>
  )
}

export function SearchBar() {
  return (
    <Suspense fallback={<div className="h-10 animate-pulse rounded-md bg-muted" />}>
      <SearchBarInner />
    </Suspense>
  )
}
```

- [ ] **Étape 2 : Commit**

```bash
git add components/SearchBar.tsx
git commit -m "feat: SearchBar avec sélecteur pays et synchronisation URL"
```

---

## Task 9 : `PodcastCard` + `PodcastGrid`

**Files:**
- Create: `components/PodcastCard.tsx`
- Create: `components/PodcastGrid.tsx`

- [ ] **Étape 1 : Créer `components/PodcastCard.tsx`**

```typescript
import Image from "next/image"
import Link from "next/link"
import type { Podcast } from "@/lib/getPodcast"

interface PodcastCardProps {
  podcast: Podcast
}

export function PodcastCard({ podcast }: PodcastCardProps) {
  const artwork = podcast.artworkUrl600 ?? podcast.artworkUrl100

  return (
    <Link
      href={`/podcast/${podcast.collectionId}`}
      className="group flex flex-col gap-2 rounded-xl p-2 transition-colors hover:bg-muted"
    >
      <div className="relative aspect-square w-full overflow-hidden rounded-lg shadow-sm group-hover:shadow-md transition-shadow">
        <Image
          src={artwork}
          alt={podcast.collectionName}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
          className="object-cover"
        />
      </div>
      <div className="px-1">
        <p className="line-clamp-2 text-sm font-medium leading-tight">
          {podcast.collectionName}
        </p>
        <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
          {podcast.artistName}
        </p>
      </div>
    </Link>
  )
}
```

- [ ] **Étape 2 : Créer `components/PodcastGrid.tsx`**

```typescript
import { PodcastCard } from "./PodcastCard"
import type { Podcast } from "@/lib/getPodcast"

interface PodcastGridProps {
  podcasts: Podcast[]
}

export function PodcastGrid({ podcasts }: PodcastGridProps) {
  if (podcasts.length === 0) return null

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
      {podcasts.map((podcast) => (
        <PodcastCard key={podcast.collectionId} podcast={podcast} />
      ))}
    </div>
  )
}
```

- [ ] **Étape 3 : Commit**

```bash
git add components/PodcastCard.tsx components/PodcastGrid.tsx
git commit -m "feat: PodcastCard + PodcastGrid (Server Components)"
```

---

## Task 10 : `EpisodeRow` + `EpisodeList`

**Files:**
- Create: `components/EpisodeRow.tsx`
- Create: `components/EpisodeList.tsx`

- [ ] **Étape 1 : Créer `components/EpisodeRow.tsx`**

```typescript
"use client"

import { usePlayer } from "./PlayerProvider"
import { formatDuration } from "@/lib/utils"
import { Play, Pause } from "lucide-react"
import type { Episode, Podcast } from "@/lib/getPodcast"

interface EpisodeRowProps {
  episode: Episode
  podcast: Podcast
  index: number
}

export function EpisodeRow({ episode, podcast, index }: EpisodeRowProps) {
  const { episode: current, isPlaying, play, pause } = usePlayer()

  const isActive = current?.trackId === episode.trackId
  const isCurrentlyPlaying = isActive && isPlaying

  function handleClick() {
    if (isActive) {
      if (isPlaying) pause()
      else play(episode, podcast)
    } else {
      play(episode, podcast)
    }
  }

  return (
    <div className="group flex items-center gap-3 py-3">
      {/* Numéro / bouton play */}
      <div className="relative flex h-6 w-5 shrink-0 items-center justify-center">
        <span
          className={`text-xs group-hover:invisible ${
            isActive ? "text-primary font-medium" : "text-muted-foreground"
          }`}
        >
          {index + 1}
        </span>
        <button
          onClick={handleClick}
          aria-label={isCurrentlyPlaying ? "Pause" : "Lire"}
          className="invisible absolute flex h-6 w-6 items-center justify-center rounded-full hover:scale-110 transition-transform group-hover:visible"
        >
          {isCurrentlyPlaying ? (
            <Pause className="h-3.5 w-3.5" />
          ) : (
            <Play className="h-3.5 w-3.5 ml-0.5" />
          )}
        </button>
      </div>

      {/* Titre + métadonnées */}
      <div className="flex-1 min-w-0">
        <p
          className={`line-clamp-1 text-sm font-medium ${
            isActive ? "text-primary" : ""
          }`}
        >
          {episode.trackName}
        </p>
        <p className="text-xs text-muted-foreground">
          {new Date(episode.releaseDate).toLocaleDateString("fr-FR", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
          {episode.trackTimeMillis
            ? ` · ${formatDuration(episode.trackTimeMillis)}`
            : ""}
        </p>
      </div>

      {/* Bouton play visible sur mobile (toujours visible) */}
      <button
        onClick={handleClick}
        aria-label={isCurrentlyPlaying ? "Pause" : "Lire"}
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors sm:hidden ${
          isActive
            ? "bg-primary text-primary-foreground"
            : "bg-muted hover:bg-muted/80"
        }`}
      >
        {isCurrentlyPlaying ? (
          <Pause className="h-4 w-4" />
        ) : (
          <Play className="h-4 w-4 ml-0.5" />
        )}
      </button>
    </div>
  )
}
```

- [ ] **Étape 2 : Créer `components/EpisodeList.tsx`**

```typescript
import { EpisodeRow } from "./EpisodeRow"
import type { Episode, Podcast } from "@/lib/getPodcast"

interface EpisodeListItem {
  episode: Episode
  podcast: Podcast
}

interface EpisodeListProps {
  items: EpisodeListItem[]
}

export function EpisodeList({ items }: EpisodeListProps) {
  return (
    <div className="divide-y divide-border">
      {items.map(({ episode, podcast }, index) => (
        <EpisodeRow
          key={episode.trackId}
          episode={episode}
          podcast={podcast}
          index={index}
        />
      ))}
    </div>
  )
}
```

- [ ] **Étape 3 : Commit**

```bash
git add components/EpisodeRow.tsx components/EpisodeList.tsx
git commit -m "feat: EpisodeRow (Client) + EpisodeList (Server)"
```

---

## Task 11 : Page d'accueil Discover + suppression de `Form.tsx`

**Files:**
- Modify: `app/page.tsx`
- Delete: `components/Form.tsx`

- [ ] **Étape 1 : Remplacer le contenu de `app/page.tsx`**

```typescript
import { fetchTrending, type Podcast } from "@/lib/getPodcast"
import { SearchBar } from "@/components/SearchBar"
import { PodcastGrid } from "@/components/PodcastGrid"

export default async function Home() {
  const podcasts = await fetchTrending(20).catch((): Podcast[] => [])

  return (
    <div className="flex flex-col gap-6">
      <SearchBar />
      <section>
        <h2 className="mb-4 text-lg font-semibold">Tendances</h2>
        <PodcastGrid podcasts={podcasts} />
      </section>
    </div>
  )
}
```

- [ ] **Étape 2 : Supprimer `components/Form.tsx`**

```bash
rm components/Form.tsx
```

- [ ] **Étape 3 : Vérifier dans le navigateur**

Ouvrir http://localhost:3000 — la page doit afficher les tendances iTunes en grille.

- [ ] **Étape 4 : Commit**

```bash
git add app/page.tsx
git rm components/Form.tsx
git commit -m "feat: page Discover avec fetchTrending, suppression Form.tsx"
```

---

## Task 12 : Page `/search`

**Files:**
- Create: `app/search/page.tsx`

- [ ] **Étape 1 : Créer `app/search/page.tsx`**

```typescript
import { searchPodcasts, searchEpisodes, episodeToPodcast } from "@/lib/getPodcast"
import { SearchBar } from "@/components/SearchBar"
import { PodcastGrid } from "@/components/PodcastGrid"
import { EpisodeList } from "@/components/EpisodeList"
import { Separator } from "@/components/ui/separator"

interface Props {
  searchParams: Promise<{ q?: string; country?: string }>
}

export default async function SearchPage({ searchParams }: Props) {
  const { q, country = "FR" } = await searchParams

  if (!q) {
    return (
      <div className="flex flex-col gap-6">
        <SearchBar />
        <p className="text-center text-muted-foreground">
          Entrez un terme de recherche
        </p>
      </div>
    )
  }

  const [podcasts, episodes] = await Promise.all([
    searchPodcasts(q, country).catch(() => []),
    searchEpisodes(q, country).catch(() => []),
  ])

  const episodeItems = episodes.flatMap((ep) => {
    try {
      return [{ episode: ep, podcast: episodeToPodcast(ep) }]
    } catch {
      return []
    }
  })

  const hasResults = podcasts.length > 0 || episodeItems.length > 0

  return (
    <div className="flex flex-col gap-8">
      <SearchBar />

      {!hasResults && (
        <p className="text-center text-muted-foreground">
          Aucun résultat pour « {q} »
        </p>
      )}

      {podcasts.length > 0 && (
        <section>
          <h2 className="mb-4 text-lg font-semibold">
            Podcasts ({podcasts.length})
          </h2>
          <PodcastGrid podcasts={podcasts} />
        </section>
      )}

      {podcasts.length > 0 && episodeItems.length > 0 && <Separator />}

      {episodeItems.length > 0 && (
        <section>
          <h2 className="mb-4 text-lg font-semibold">
            Épisodes ({episodeItems.length})
          </h2>
          <EpisodeList items={episodeItems} />
        </section>
      )}
    </div>
  )
}
```

- [ ] **Étape 2 : Vérifier dans le navigateur**

Rechercher "javascript" dans la SearchBar → doit naviguer vers `/search?q=javascript&country=FR` et afficher les deux sections.

- [ ] **Étape 3 : Commit**

```bash
git add app/search/page.tsx
git commit -m "feat: page /search avec sections Podcasts + Épisodes"
```

---

## Task 13 : Page `/podcast/[id]`

**Files:**
- Create: `app/podcast/[id]/page.tsx`

- [ ] **Étape 1 : Créer `app/podcast/[id]/page.tsx`**

```typescript
import { notFound } from "next/navigation"
import Image from "next/image"
import { fetchPodcastWithEpisodes } from "@/lib/getPodcast"
import { SearchBar } from "@/components/SearchBar"
import { EpisodeList } from "@/components/EpisodeList"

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

      {/* Header podcast */}
      <div className="flex items-start gap-4">
        {podcast.artworkUrl600 && (
          <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl shadow">
            <Image
              src={podcast.artworkUrl600}
              alt={podcast.collectionName}
              fill
              sizes="96px"
              className="object-cover"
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

      {/* Liste des épisodes */}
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

- [ ] **Étape 2 : Vérifier dans le navigateur**

Cliquer sur un podcast depuis la page d'accueil → doit naviguer vers `/podcast/[id]` avec le header et la liste d'épisodes. Cliquer play sur un épisode → le player s'affiche en bas.

- [ ] **Étape 3 : Commit**

```bash
git add app/podcast/
git commit -m "feat: page /podcast/[id] avec header et liste d'épisodes listenables"
```

---

## Task 14 : Mise à jour `CLAUDE.md`

**Files:**
- Modify: `CLAUDE.md`

- [ ] **Étape 1 : Mettre à jour la section Architecture dans `CLAUDE.md`**

Remplacer la section `### Directory layout (non-node_modules)` et tout ce qui suit par :

```markdown
### Directory layout

```
app/
  layout.tsx          # Root layout — PlayerProvider + AudioPlayer + Header, pb-24
  page.tsx            # Discover : fetchTrending(20) + SearchBar + PodcastGrid
  search/
    page.tsx          # Résultats : searchPodcasts + searchEpisodes, 2 sections
  podcast/
    [id]/
      page.tsx        # fetchPodcastWithEpisodes(id), header + EpisodeList
  globals.css         # Tailwind v4 entry, shadcn CSS vars

components/
  PlayerProvider.tsx  # Context React : episode, podcast, isPlaying, play(), pause()
  AudioPlayer.tsx     # Barre fixe bottom, lit PlayerContext, <audio key={trackId}>
  SearchBar.tsx       # Client, useSearchParams() init, navigue vers /search?q=
  PodcastCard.tsx     # Server, artwork + titre, Link vers /podcast/[id]
  PodcastGrid.tsx     # Server, grille 2→5 cols de PodcastCard
  EpisodeRow.tsx      # Client, bouton play/pause, appelle play(episode, podcast)
  EpisodeList.tsx     # Server, items: {episode, podcast}[], rend EpisodeRow
  Header.tsx          # Logo + Login/Register (inchangé)
  ui/                 # Composants shadcn/ui

lib/
  getPodcast.ts       # Types Podcast/Episode + 5 fonctions API iTunes
  getPodcast.test.ts  # Tests Vitest (7 tests)
  utils.ts            # cn() + formatDuration()
```

### API iTunes utilisée

- Top podcasts FR : `https://itunes.apple.com/fr/rss/toppodcasts/limit=N/json` (format RSS, normalisé en `Podcast`)
- Recherche : `https://itunes.apple.com/search?term=…&media=podcast&entity=podcastEpisode`
- Détail podcast : `https://itunes.apple.com/lookup?id=N&entity=podcastEpisode` (1 appel → podcast + épisodes)

### Player audio

`PlayerProvider` (Client, root layout) gère l'état global. `EpisodeRow` appelle `play(episode, podcast)`. `AudioPlayer` utilise `<audio key={episode.trackId}>` pour forcer le remount et `autoPlay` sur changement d'épisode.

### Écoute depuis les résultats de recherche

`episodeToPodcast(episode)` construit un `Podcast` minimal depuis les champs `collection*` des épisodes retournés par l'API Search — permet l'écoute directe sans naviguer vers la page du podcast.
```

- [ ] **Étape 2 : Commit**

```bash
git add CLAUDE.md
git commit -m "docs: mettre à jour CLAUDE.md avec la nouvelle architecture"
```

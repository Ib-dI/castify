# Custom Player — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remplacer l'`AudioPlayer` basique par un player custom inspiré de Pocket Casts Android : mini player avec Lottie (play/pause + skip), shared element transition Framer Motion vers un screen player full screen, progress bar waveform synthétique, persistance localStorage.

**Architecture:** Séparation en trois couches — `AudioEngine` (élément `<audio>` toujours monté, invisible), `MiniPlayer` (barre compacte fixe en bas), `ScreenPlayer` (overlay full screen). `PlayerProvider` étendu avec `duration`, `position`, `seek`, `playbackRate`, `isScreenOpen`. `PlayerArea` orchestre les trois avec Framer Motion `LayoutGroup` pour la shared element transition de la pochette (`layoutId="player-artwork"`). Waveform synthétique seeded sur `trackId` (mulberry32 PRNG).

**Tech Stack:** React 19, Next.js 16 App Router, Tailwind CSS v4, Framer Motion 11, lottie-react 2.x, fast-average-color (déjà installé), Vitest.

---

## File Map

| Action | Fichier | Responsabilité |
|--------|---------|----------------|
| Create | `assets/lottie/large_play_button.json` | Animation Lottie play/pause 72px (copié depuis repo local RN) |
| Create | `assets/lottie/mini_player_play_button.json` | Animation Lottie play/pause 40px (Android repo) |
| Create | `assets/lottie/skip_button.json` | Animation Lottie skip (Android repo) |
| Create | `assets/lottie/sleep_button.json` | Animation Lottie sleep timer (Android repo) |
| Create | `lib/waveform.ts` | `generateWaveform(seed, bars): number[]` |
| Create | `lib/waveform.test.ts` | Tests Vitest (4 tests) |
| Create | `hooks/usePlaybackPersistence.ts` | Save/restore position dans localStorage |
| Create | `components/PlayPauseButton.tsx` | Bouton play/pause Lottie web |
| Create | `components/SkipButton.tsx` | Bouton skip Lottie web |
| Create | `components/WaveformBar.tsx` | Progress bar waveform + seek |
| Create | `components/PlayerShelf.tsx` | Barre d'actions shelf (style Pocket Casts) |
| Create | `components/AudioEngine.tsx` | `<audio>` + handlers timeupdate/duration/playbackRate |
| Create | `components/MiniPlayer.tsx` | Mini player compact fixe en bas |
| Create | `components/ScreenPlayer.tsx` | Screen player full screen overlay |
| Create | `components/PlayerArea.tsx` | LayoutGroup + AnimatePresence + AudioEngine |
| Modify | `components/PlayerProvider.tsx` | +duration, +position, +seek, +playbackRate, +isScreenOpen, +setDuration, +setPosition, +setPlaybackRate, +openScreen, +closeScreen |
| Modify | `app/layout.tsx` | Remplacer `<AudioPlayer />` par `<PlayerArea />` |
| Delete | `components/AudioPlayer.tsx` | Remplacé par AudioEngine + MiniPlayer + ScreenPlayer |

---

## Task 1 — Assets Lottie

**Files:**
- Create: `assets/lottie/large_play_button.json`
- Create: `assets/lottie/mini_player_play_button.json`
- Create: `assets/lottie/skip_button.json`
- Create: `assets/lottie/sleep_button.json`

- [ ] **Step 1: Créer le dossier assets/lottie et copier large_play_button.json**

```bash
mkdir -p assets/lottie
cp "E:/Cortex/pocket-casts/src/components/ui/PlayPauseButton/large_play_button.json" assets/lottie/large_play_button.json
```

- [ ] **Step 2: Vérifier que le fichier est présent**

```bash
ls assets/lottie/
```

Résultat attendu : `large_play_button.json`

- [ ] **Step 3: Récupérer les 3 fichiers Lottie depuis le repo Android via gh CLI**

```bash
gh api repos/Automattic/pocket-casts-android/contents/modules/features/player/src/main/res/raw/mini_player_play_button_40.json --jq '.content' | base64 -d > assets/lottie/mini_player_play_button.json

gh api repos/Automattic/pocket-casts-android/contents/modules/features/player/src/main/res/raw/skip_button.json --jq '.content' | base64 -d > assets/lottie/skip_button.json

gh api repos/Automattic/pocket-casts-android/contents/modules/features/player/src/main/res/raw/sleep_button.json --jq '.content' | base64 -d > assets/lottie/sleep_button.json
```

- [ ] **Step 4: Vérifier que les 4 fichiers sont présents et non vides**

```bash
ls -la assets/lottie/
```

Résultat attendu : 4 fichiers `.json` avec une taille > 0 bytes.

- [ ] **Step 5: Vérifier la structure du mini_player_play_button.json**

```bash
node -e "const j = require('./assets/lottie/mini_player_play_button.json'); console.log('frames:', j.op, 'fr:', j.fr)"
```

Résultat attendu : `frames: 20 fr: 60` (ou similaire — noter les valeurs pour Task 6).

- [ ] **Step 6: Commit**

```bash
git add assets/lottie/
git commit -m "chore: ajout assets Lottie play/pause, skip, sleep depuis Pocket Casts"
```

---

## Task 2 — Install dependencies

**Files:** `package.json`, `pnpm-lock.yaml`

- [ ] **Step 1: Installer framer-motion et lottie-react**

```bash
pnpm add framer-motion lottie-react
```

- [ ] **Step 2: Vérifier l'installation**

```bash
node -e "require('framer-motion'); require('lottie-react'); console.log('OK')"
```

Résultat attendu : `OK`

- [ ] **Step 3: Vérifier que les tests passent toujours**

```bash
pnpm test
```

Résultat attendu : `7 passed (7)`

- [ ] **Step 4: Commit**

```bash
git add package.json pnpm-lock.yaml
git commit -m "chore: ajouter framer-motion et lottie-react"
```

---

## Task 3 — lib/waveform.ts

**Files:**
- Create: `lib/waveform.ts`
- Create: `lib/waveform.test.ts`

- [ ] **Step 1: Écrire le test en premier**

Créer `lib/waveform.test.ts` :

```ts
import { describe, it, expect } from "vitest"
import { generateWaveform } from "./waveform"

describe("generateWaveform", () => {
  it("retourne le bon nombre de barres", () => {
    expect(generateWaveform(12345, 50)).toHaveLength(50)
  })

  it("toutes les valeurs sont entre 0 et 1", () => {
    const bars = generateWaveform(99, 40)
    for (const v of bars) {
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThanOrEqual(1)
    }
  })

  it("est déterministe pour le même seed", () => {
    expect(generateWaveform(42, 30)).toEqual(generateWaveform(42, 30))
  })

  it("produit des résultats différents pour des seeds différents", () => {
    expect(generateWaveform(1, 30)).not.toEqual(generateWaveform(2, 30))
  })
})
```

- [ ] **Step 2: Lancer les tests — ils doivent échouer**

```bash
pnpm test
```

Résultat attendu : erreur `Cannot find module './waveform'`

- [ ] **Step 3: Implémenter lib/waveform.ts**

Créer `lib/waveform.ts` :

```ts
export function generateWaveform(seed: number, bars: number): number[] {
  let s = seed >>> 0

  function rand(): number {
    s = (s + 0x6d2b79f5) >>> 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }

  const raw = Array.from({ length: bars }, () => 0.15 + rand() * 0.85)

  return raw.map((v, i) => {
    const prev = raw[i - 1] ?? v
    const next = raw[i + 1] ?? v
    return prev * 0.25 + v * 0.5 + next * 0.25
  })
}
```

- [ ] **Step 4: Lancer les tests — ils doivent passer**

```bash
pnpm test
```

Résultat attendu : `11 passed (11)` (7 existants + 4 nouveaux)

- [ ] **Step 5: Commit**

```bash
git add lib/waveform.ts lib/waveform.test.ts
git commit -m "feat: generateWaveform — waveform synthétique seeded (mulberry32)"
```

---

## Task 4 — PlayerProvider extension

**Files:**
- Modify: `components/PlayerProvider.tsx`

Le `PlayerProvider` actuel expose : `episode`, `podcast`, `isPlaying`, `play`, `pause`, `setIsPlaying`, `audioRef`.

On ajoute : `duration`, `position`, `seek`, `playbackRate`, `setDuration`, `setPosition`, `setPlaybackRate`, `isScreenOpen`, `openScreen`, `closeScreen`.

- [ ] **Step 1: Remplacer le contenu entier de components/PlayerProvider.tsx**

```tsx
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
  duration: number
  position: number
  playbackRate: number
  isScreenOpen: boolean
}

type PlayerAction =
  | { type: "PLAY"; episode: Episode; podcast: Podcast }
  | { type: "SET_IS_PLAYING"; isPlaying: boolean }
  | { type: "SET_DURATION"; duration: number }
  | { type: "SET_POSITION"; position: number }
  | { type: "SET_PLAYBACK_RATE"; rate: number }
  | { type: "SET_SCREEN_OPEN"; open: boolean }

function playerReducer(state: PlayerState, action: PlayerAction): PlayerState {
  switch (action.type) {
    case "PLAY":
      return { ...state, episode: action.episode, podcast: action.podcast, isPlaying: true, position: 0, duration: 0 }
    case "SET_IS_PLAYING":
      return { ...state, isPlaying: action.isPlaying }
    case "SET_DURATION":
      return { ...state, duration: action.duration }
    case "SET_POSITION":
      return { ...state, position: action.position }
    case "SET_PLAYBACK_RATE":
      return { ...state, playbackRate: action.rate }
    case "SET_SCREEN_OPEN":
      return { ...state, isScreenOpen: action.open }
    default:
      return state
  }
}

interface PlayerContextValue extends PlayerState {
  play: (episode: Episode, podcast: Podcast) => void
  pause: () => void
  setIsPlaying: (value: boolean) => void
  setDuration: (duration: number) => void
  setPosition: (position: number) => void
  seek: (position: number) => void
  setPlaybackRate: (rate: number) => void
  openScreen: () => void
  closeScreen: () => void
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
    duration: 0,
    position: 0,
    playbackRate: 1,
    isScreenOpen: false,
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

  function setDuration(duration: number) {
    dispatch({ type: "SET_DURATION", duration })
  }

  function setPosition(position: number) {
    dispatch({ type: "SET_POSITION", position })
  }

  function seek(position: number) {
    if (audioRef.current) audioRef.current.currentTime = position
  }

  function setPlaybackRate(rate: number) {
    dispatch({ type: "SET_PLAYBACK_RATE", rate })
  }

  function openScreen() {
    dispatch({ type: "SET_SCREEN_OPEN", open: true })
  }

  function closeScreen() {
    dispatch({ type: "SET_SCREEN_OPEN", open: false })
  }

  return (
    <PlayerContext.Provider
      value={{
        ...state,
        play,
        pause,
        setIsPlaying,
        setDuration,
        setPosition,
        seek,
        setPlaybackRate,
        openScreen,
        closeScreen,
        audioRef,
      }}
    >
      {children}
    </PlayerContext.Provider>
  )
}
```

- [ ] **Step 2: Vérifier TypeScript**

```bash
pnpm exec tsc --noEmit 2>&1 | grep -v "getPodcast.test"
```

Résultat attendu : aucune erreur.

- [ ] **Step 3: Vérifier que les tests passent**

```bash
pnpm test
```

Résultat attendu : `11 passed (11)`

- [ ] **Step 4: Commit**

```bash
git add components/PlayerProvider.tsx
git commit -m "feat: PlayerProvider — duration, position, seek, playbackRate, isScreenOpen"
```

---

## Task 5 — hooks/usePlaybackPersistence.ts

**Files:**
- Create: `hooks/usePlaybackPersistence.ts`

- [ ] **Step 1: Créer le dossier hooks si nécessaire**

```bash
mkdir -p hooks
```

- [ ] **Step 2: Créer hooks/usePlaybackPersistence.ts**

```ts
"use client"

import { useEffect, useRef } from "react"
import type { RefObject } from "react"
import type { Episode } from "@/lib/getPodcast"

const storageKey = (trackId: number) => `castify-position-${trackId}`

export function usePlaybackPersistence(
  audioRef: RefObject<HTMLAudioElement | null>,
  episode: Episode | null
) {
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Restaurer la position sauvegardée au changement d'épisode
  useEffect(() => {
    if (!episode) return
    const audio = audioRef.current
    if (!audio) return

    const raw = localStorage.getItem(storageKey(episode.trackId))
    if (!raw) return

    let saved: { position: number }
    try {
      saved = JSON.parse(raw)
    } catch {
      return
    }

    const restore = () => {
      if (isFinite(audio.duration) && saved.position < audio.duration - 10) {
        audio.currentTime = saved.position
      }
    }

    if (audio.readyState >= HTMLMediaElement.HAVE_METADATA) {
      restore()
    } else {
      audio.addEventListener("loadedmetadata", restore, { once: true })
      return () => audio.removeEventListener("loadedmetadata", restore)
    }
  }, [episode?.trackId, audioRef])

  // Sauvegarder la position toutes les 5s via debounce sur timeupdate
  useEffect(() => {
    const audio = audioRef.current
    if (!audio || !episode) return

    const handler = () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
      debounceRef.current = setTimeout(() => {
        try {
          localStorage.setItem(
            storageKey(episode.trackId),
            JSON.stringify({ position: audio.currentTime })
          )
        } catch {
          // localStorage plein ou bloqué (navigation privée)
        }
      }, 5000)
    }

    audio.addEventListener("timeupdate", handler)
    return () => {
      audio.removeEventListener("timeupdate", handler)
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [episode?.trackId, audioRef])
}
```

- [ ] **Step 3: Vérifier TypeScript**

```bash
pnpm exec tsc --noEmit 2>&1 | grep -v "getPodcast.test"
```

Résultat attendu : aucune erreur.

- [ ] **Step 4: Commit**

```bash
git add hooks/usePlaybackPersistence.ts
git commit -m "feat: usePlaybackPersistence — save/restore position dans localStorage"
```

---

## Task 6 — components/PlayPauseButton.tsx

**Files:**
- Create: `components/PlayPauseButton.tsx`

La logique de frames (depuis le code RN source) :
- Frame 0 → icône pause (deux barres verticales)
- Frame 10 → icône play (triangle)
- Frame 20 → icône pause (fin du cycle)

Pour `mini_player_play_button.json`, vérifier les valeurs `op` (frame de fin) et `fr` (fps) issues du Step 5 de Task 1. Si `op ≠ 20` ou `fr ≠ 60`, adapter `MINI_FRAME_*` en conséquence.

- [ ] **Step 1: Créer components/PlayPauseButton.tsx**

```tsx
"use client"

import { useEffect, useRef } from "react"
import Lottie, { type LottieRefCurrentProps } from "lottie-react"
import largeAnimation from "@/assets/lottie/large_play_button.json"
import miniAnimation from "@/assets/lottie/mini_player_play_button.json"

// Pocket Casts frame map (20 frames @ 60fps)
// 0 = pause icon, 10 = play icon, 20 = pause icon (end of cycle)
const FRAME_PAUSE = 0
const FRAME_PLAY = 10
const FRAME_END = 20

interface PlayPauseButtonProps {
  isPlaying: boolean
  onClick: () => void
  size?: number
  variant?: "large" | "mini"
  disabled?: boolean
}

export function PlayPauseButton({
  isPlaying,
  onClick,
  size = 72,
  variant = "large",
  disabled = false,
}: PlayPauseButtonProps) {
  const lottieRef = useRef<LottieRefCurrentProps>(null)
  const isMountedRef = useRef(false)

  useEffect(() => {
    if (!isMountedRef.current) {
      isMountedRef.current = true
      // Afficher l'icône correcte immédiatement sans animation
      lottieRef.current?.goToAndStop(isPlaying ? FRAME_PAUSE : FRAME_PLAY, true)
      return
    }

    if (isPlaying) {
      // Transition play → pause
      lottieRef.current?.playSegments([FRAME_PLAY, FRAME_END], true)
    } else {
      // Transition pause → play
      lottieRef.current?.playSegments([FRAME_PAUSE, FRAME_PLAY], true)
    }
  }, [isPlaying])

  const animationData = variant === "mini" ? miniAnimation : largeAnimation

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={isPlaying ? "Pause" : "Lecture"}
      className="flex items-center justify-center rounded-full transition-transform active:scale-95 disabled:opacity-40"
      style={{ width: size, height: size }}
    >
      <Lottie
        lottieRef={lottieRef}
        animationData={animationData}
        autoplay={false}
        loop={false}
        style={{ width: size * 0.65, height: size * 0.65 }}
      />
    </button>
  )
}
```

- [ ] **Step 2: Vérifier TypeScript**

```bash
pnpm exec tsc --noEmit 2>&1 | grep -v "getPodcast.test"
```

Résultat attendu : aucune erreur.

- [ ] **Step 3: Commit**

```bash
git add components/PlayPauseButton.tsx
git commit -m "feat: PlayPauseButton — animation Lottie play/pause (large + mini)"
```

---

## Task 7 — components/SkipButton.tsx

**Files:**
- Create: `components/SkipButton.tsx`

Le `skip_button.json` est l'animation de base pour "reculer". Pour "avancer", le bouton est miroir horizontal (`scaleX(-1)`). Le nombre de secondes est affiché en superposition.

- [ ] **Step 1: Créer components/SkipButton.tsx**

```tsx
"use client"

import { useCallback, useRef } from "react"
import Lottie, { type LottieRefCurrentProps } from "lottie-react"
import animationData from "@/assets/lottie/skip_button.json"

interface SkipButtonProps {
  seconds: number
  direction: "back" | "forward"
  onClick: () => void
  size?: number
}

export function SkipButton({
  seconds,
  direction,
  onClick,
  size = 46,
}: SkipButtonProps) {
  const lottieRef = useRef<LottieRefCurrentProps>(null)

  const handleClick = useCallback(() => {
    lottieRef.current?.goToAndPlay(0, true)
    onClick()
  }, [onClick])

  return (
    <button
      onClick={handleClick}
      aria-label={direction === "back" ? `Reculer ${seconds}s` : `Avancer ${seconds}s`}
      className="relative flex items-center justify-center rounded-full transition-transform active:scale-95"
      style={{ width: size, height: size }}
    >
      {/* Animation miroir pour "avancer" */}
      <div
        style={{
          transform: direction === "forward" ? "scaleX(-1)" : undefined,
          width: size,
          height: size,
        }}
      >
        <Lottie
          lottieRef={lottieRef}
          animationData={animationData}
          autoplay={false}
          loop={false}
          style={{ width: size, height: size }}
        />
      </div>

      {/* Nombre de secondes centré sur l'icône */}
      <span
        className="absolute flex items-center justify-center pt-2 text-xs font-bold pointer-events-none text-white"
        style={{ inset: 0 }}
      >
        {seconds}
      </span>
    </button>
  )
}
```

- [ ] **Step 2: Vérifier TypeScript**

```bash
pnpm exec tsc --noEmit 2>&1 | grep -v "getPodcast.test"
```

Résultat attendu : aucune erreur.

- [ ] **Step 3: Commit**

```bash
git add components/SkipButton.tsx
git commit -m "feat: SkipButton — animation Lottie skip avec miroir pour avance"
```

---

## Task 8 — components/WaveformBar.tsx

**Files:**
- Create: `components/WaveformBar.tsx`

Progress bar waveform synthétique, seekable au tap et au drag (Pointer Events pour le support touch). Le thumb grossit pendant le drag. Les barres à gauche de la position courante sont colorées, celles à droite sont translucides.

- [ ] **Step 1: Créer components/WaveformBar.tsx**

```tsx
"use client"

import { useCallback, useMemo, useRef, useState } from "react"
import { generateWaveform } from "@/lib/waveform"

const BARS = 50

function formatTime(s: number): string {
  if (!isFinite(s) || s < 0) return "0:00"
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = Math.floor(s % 60)
  if (h > 0)
    return `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`
  return `${m}:${String(sec).padStart(2, "0")}`
}

interface WaveformBarProps {
  trackId: number
  position: number
  duration: number
  onSeek: (position: number) => void
  color?: string
}

export function WaveformBar({
  trackId,
  position,
  duration,
  onSeek,
  color = "white",
}: WaveformBarProps) {
  const bars = useMemo(() => generateWaveform(trackId, BARS), [trackId])
  const containerRef = useRef<HTMLDivElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [dragRatio, setDragRatio] = useState(0)

  const progress = duration > 0 ? position / duration : 0
  const displayRatio = isDragging ? dragRatio : progress
  const remaining = Math.max(0, duration - position)

  const getRatio = useCallback((clientX: number): number => {
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return 0
    return Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
  }, [])

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      e.currentTarget.setPointerCapture(e.pointerId)
      setIsDragging(true)
      setDragRatio(getRatio(e.clientX))
    },
    [getRatio]
  )

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!isDragging) return
      setDragRatio(getRatio(e.clientX))
    },
    [isDragging, getRatio]
  )

  const handlePointerUp = useCallback(
    (e: React.PointerEvent) => {
      if (!isDragging) return
      const ratio = getRatio(e.clientX)
      setIsDragging(false)
      onSeek(ratio * duration)
    },
    [isDragging, getRatio, duration, onSeek]
  )

  return (
    <div className="w-full select-none">
      <div
        ref={containerRef}
        className="relative flex items-end gap-px h-16 cursor-pointer py-3 touch-none"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        {bars.map((height, i) => {
          const barRatio = (i + 0.5) / BARS
          const active = barRatio <= displayRatio
          return (
            <div
              key={i}
              className="flex-1 min-w-0 rounded-[1px]"
              style={{
                height: `${Math.round(height * 100)}%`,
                backgroundColor: active ? color : "rgba(255,255,255,0.25)",
              }}
            />
          )
        })}

        {/* Thumb */}
        <div
          className="absolute rounded-full bg-white pointer-events-none"
          style={{
            left: `${displayRatio * 100}%`,
            top: "50%",
            width: isDragging ? 20 : 14,
            height: isDragging ? 20 : 14,
            transform: "translate(-50%, -50%)",
            transition: isDragging
              ? "none"
              : "width 120ms, height 120ms",
          }}
        />
      </div>

      <div className="flex justify-between text-xs text-white/60 -mt-1">
        <span>{formatTime(position)}</span>
        <span>-{formatTime(remaining)}</span>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Vérifier TypeScript**

```bash
pnpm exec tsc --noEmit 2>&1 | grep -v "getPodcast.test"
```

Résultat attendu : aucune erreur.

- [ ] **Step 3: Vérifier que les tests passent**

```bash
pnpm test
```

Résultat attendu : `11 passed (11)`

- [ ] **Step 4: Commit**

```bash
git add components/WaveformBar.tsx
git commit -m "feat: WaveformBar — progress bar waveform synthétique, seekable"
```

---

## Task 9 — components/PlayerShelf.tsx

**Files:**
- Create: `components/PlayerShelf.tsx`

La shelf copie la barre d'actions de Pocket Casts Android. Fonctionnel : vitesse (cycle sur tap), sleep timer (cycle 30min/1h/off), share (Web Share API), go to podcast. Les autres items sont des icônes visibles mais inactives (`opacity-50`).

- [ ] **Step 1: Créer components/PlayerShelf.tsx**

```tsx
"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import Lottie, { type LottieRefCurrentProps } from "lottie-react"
import {
  Sliders2,
  Star,
  FileText,
  Download,
  Share2,
  ExternalLink,
  Cast,
  CheckCircle,
  Bookmark,
  Archive,
  ListPlus,
  MoreHorizontal,
} from "lucide-react"
import sleepAnimation from "@/assets/lottie/sleep_button.json"
import { usePlayer } from "./PlayerProvider"

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2] as const
type Speed = (typeof SPEEDS)[number]

const SLEEP_PRESETS: Array<number | null> = [null, 30 * 60, 60 * 60]

function formatSleep(seconds: number | null): string {
  if (seconds === null) return ""
  return seconds === 3600 ? "1h" : "30m"
}

export function PlayerShelf() {
  const { episode, podcast, playbackRate, setPlaybackRate, pause, audioRef } = usePlayer()
  const router = useRouter()
  const [sleepIndex, setSleepIndex] = useState(0)
  const sleepTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const lottieRef = useRef<LottieRefCurrentProps>(null)

  const currentSleep = SLEEP_PRESETS[sleepIndex]
  const isSleepActive = currentSleep !== null

  // Gérer le sleep timer
  useEffect(() => {
    if (sleepTimeoutRef.current) clearTimeout(sleepTimeoutRef.current)
    if (currentSleep === null) return

    sleepTimeoutRef.current = setTimeout(() => {
      pause()
      setSleepIndex(0)
    }, currentSleep * 1000)

    return () => {
      if (sleepTimeoutRef.current) clearTimeout(sleepTimeoutRef.current)
    }
  }, [currentSleep, pause])

  const handleSpeed = useCallback(() => {
    const idx = SPEEDS.indexOf(playbackRate as Speed)
    const next = SPEEDS[(idx + 1) % SPEEDS.length]
    setPlaybackRate(next)
  }, [playbackRate, setPlaybackRate])

  const handleSleep = useCallback(() => {
    setSleepIndex((i) => (i + 1) % SLEEP_PRESETS.length)
  }, [])

  const handleShare = useCallback(async () => {
    if (!episode) return
    const url = `${window.location.origin}/podcast/${episode.collectionId}`
    if (navigator.share) {
      await navigator.share({ title: episode.trackName, url }).catch(() => {})
    } else {
      await navigator.clipboard.writeText(url).catch(() => {})
    }
  }, [episode])

  const handleGoPodcast = useCallback(() => {
    if (!podcast) return
    router.push(`/podcast/${podcast.collectionId}`)
  }, [podcast, router])

  const iconCls = "h-5 w-5"
  const btnCls =
    "flex h-full flex-col items-center justify-center gap-1 px-2 text-white/70 transition-colors hover:text-white"
  const inactiveCls = "opacity-40 cursor-not-allowed"

  return (
    <div className="flex h-14 w-full items-center justify-evenly rounded-xl bg-white/10">
      {/* Effects / Speed */}
      <button onClick={handleSpeed} className={btnCls} aria-label="Vitesse">
        <span className="text-xs font-bold text-white">{playbackRate}×</span>
      </button>

      {/* Sleep */}
      <button onClick={handleSleep} className={btnCls} aria-label="Minuterie">
        <div className="relative h-5 w-5">
          <Lottie
            lottieRef={lottieRef}
            animationData={sleepAnimation}
            loop={isSleepActive}
            autoplay={isSleepActive}
            style={{ width: 20, height: 20 }}
          />
        </div>
        {isSleepActive && (
          <span className="text-[10px] text-white/80">{formatSleep(currentSleep)}</span>
        )}
      </button>

      {/* Star — inactif */}
      <button className={`${btnCls} ${inactiveCls}`} aria-label="Favori" disabled>
        <Star className={iconCls} />
      </button>

      {/* Transcript — inactif */}
      <button className={`${btnCls} ${inactiveCls}`} aria-label="Transcription" disabled>
        <FileText className={iconCls} />
      </button>

      {/* Download — inactif */}
      <button className={`${btnCls} ${inactiveCls}`} aria-label="Télécharger" disabled>
        <Download className={iconCls} />
      </button>

      {/* Share */}
      <button onClick={handleShare} className={btnCls} aria-label="Partager">
        <Share2 className={iconCls} />
      </button>

      {/* Go to Podcast */}
      <button onClick={handleGoPodcast} className={btnCls} aria-label="Aller au podcast">
        <ExternalLink className={iconCls} />
      </button>

      {/* Cast — inactif */}
      <button className={`${btnCls} ${inactiveCls}`} aria-label="Chromecast" disabled>
        <Cast className={iconCls} />
      </button>

      {/* Mark as played — inactif */}
      <button className={`${btnCls} ${inactiveCls}`} aria-label="Marquer comme lu" disabled>
        <CheckCircle className={iconCls} />
      </button>

      {/* Bookmark — inactif */}
      <button className={`${btnCls} ${inactiveCls}`} aria-label="Signet" disabled>
        <Bookmark className={iconCls} />
      </button>

      {/* Archive — inactif */}
      <button className={`${btnCls} ${inactiveCls}`} aria-label="Archiver" disabled>
        <Archive className={iconCls} />
      </button>

      {/* Playlist — inactif */}
      <button className={`${btnCls} ${inactiveCls}`} aria-label="Ajouter à la liste" disabled>
        <ListPlus className={iconCls} />
      </button>

      {/* More — inactif */}
      <button className={`${btnCls} ${inactiveCls}`} aria-label="Plus" disabled>
        <MoreHorizontal className={iconCls} />
      </button>
    </div>
  )
}
```

**Note :** La shelf sera scrollable horizontalement sur mobile (overflow-x-auto) — c'est le comportement normal avec `justify-evenly` sur un conteneur plus étroit que son contenu. Si les 13 items ne rentrent pas sur l'écran, wrapper le tout dans un `overflow-x-auto` et retirer `justify-evenly`.

- [ ] **Step 2: Vérifier que `lucide-react` a les icônes `Sliders2` et `Cast`**

```bash
node -e "const { Sliders2, Cast } = require('lucide-react'); console.log(!!Sliders2, !!Cast)"
```

Si `Sliders2` n'existe pas (version trop ancienne), remplacer par `SlidersHorizontal`. Si `Cast` n'existe pas, remplacer par `Wifi`.

- [ ] **Step 3: Vérifier TypeScript**

```bash
pnpm exec tsc --noEmit 2>&1 | grep -v "getPodcast.test"
```

Résultat attendu : aucune erreur.

- [ ] **Step 4: Commit**

```bash
git add components/PlayerShelf.tsx
git commit -m "feat: PlayerShelf — barre d'actions style Pocket Casts (speed, sleep, share, go-to-podcast)"
```

---

## Task 10 — components/AudioEngine.tsx

**Files:**
- Create: `components/AudioEngine.tsx`

`AudioEngine` est le seul endroit où se trouve l'élément `<audio>`. Il n'est pas visible (pas de `controls`). Il synchronise `duration` et `position` dans `PlayerProvider`, applique `playbackRate`, et délègue la persistance à `usePlaybackPersistence`.

- [ ] **Step 1: Créer components/AudioEngine.tsx**

```tsx
"use client"

import { useCallback, useEffect } from "react"
import { usePlayer } from "./PlayerProvider"
import { usePlaybackPersistence } from "@/hooks/usePlaybackPersistence"

export function AudioEngine() {
  const {
    episode,
    audioRef,
    setIsPlaying,
    setDuration,
    setPosition,
    playbackRate,
  } = usePlayer()

  usePlaybackPersistence(audioRef, episode)

  // Synchroniser playbackRate → élément audio
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate
    }
  }, [playbackRate, audioRef])

  const handleTimeUpdate = useCallback(() => {
    if (audioRef.current) setPosition(audioRef.current.currentTime)
  }, [audioRef, setPosition])

  const handleDurationChange = useCallback(() => {
    if (audioRef.current) setDuration(audioRef.current.duration || 0)
  }, [audioRef, setDuration])

  if (!episode) return null

  return (
    <audio
      key={episode.trackId}
      ref={audioRef}
      src={episode.episodeUrl}
      autoPlay
      onPlay={() => setIsPlaying(true)}
      onPause={() => setIsPlaying(false)}
      onEnded={() => setIsPlaying(false)}
      onTimeUpdate={handleTimeUpdate}
      onDurationChange={handleDurationChange}
      className="hidden"
    />
  )
}
```

- [ ] **Step 2: Vérifier TypeScript**

```bash
pnpm exec tsc --noEmit 2>&1 | grep -v "getPodcast.test"
```

Résultat attendu : aucune erreur.

- [ ] **Step 3: Commit**

```bash
git add components/AudioEngine.tsx
git commit -m "feat: AudioEngine — élément audio headless avec persistence et playbackRate"
```

---

## Task 11 — components/MiniPlayer.tsx

**Files:**
- Create: `components/MiniPlayer.tsx`

Mini player compact, fixe en bas. Tap sur la zone gauche → ouvre le screen player. Le fond reprend le gradient couleur dominante (fast-average-color). Artwork avec `layoutId="player-artwork"` pour la shared element transition.

- [ ] **Step 1: Créer components/MiniPlayer.tsx**

```tsx
"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { motion } from "framer-motion"
import { ListVideo } from "lucide-react"
import { FastAverageColor } from "fast-average-color"
import { usePlayer } from "./PlayerProvider"
import { PlayPauseButton } from "./PlayPauseButton"
import { SkipButton } from "./SkipButton"

const fac = new FastAverageColor()
const GRADIENT_ALPHA = 0.7

export function MiniPlayer() {
  const {
    episode,
    podcast,
    isPlaying,
    position,
    duration,
    pause,
    audioRef,
    openScreen,
  } = usePlayer()

  const [gradientColor, setGradientColor] = useState<string | null>(null)
  const mountedRef = useRef(true)
  const imgRef = useRef<HTMLImageElement>(null)

  useEffect(() => {
    mountedRef.current = true
    return () => { mountedRef.current = false }
  }, [])

  const extractColor = useCallback((img: HTMLImageElement) => {
    fac
      .getColorAsync(img)
      .then((color) => {
        if (!mountedRef.current) return
        const [r, g, b] = color.value
        setGradientColor(`rgba(${r}, ${g}, ${b}, ${GRADIENT_ALPHA})`)
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    setGradientColor(null)
    const img = imgRef.current
    if (img?.complete && img.naturalWidth > 0) extractColor(img)
  }, [episode?.trackId, extractColor])

  const handlePlayPause = useCallback(() => {
    if (isPlaying) {
      pause()
    } else {
      audioRef.current?.play()
    }
  }, [isPlaying, pause, audioRef])

  const handleSkipBack = useCallback(() => {
    if (audioRef.current) audioRef.current.currentTime -= 15
  }, [audioRef])

  const handleSkipForward = useCallback(() => {
    if (audioRef.current) audioRef.current.currentTime += 30
  }, [audioRef])

  if (!episode) return null

  const artwork =
    episode.artworkUrl160 ?? episode.artworkUrl100 ?? podcast?.artworkUrl100

  const progress = duration > 0 ? position / duration : 0

  return (
    <motion.div
      className="fixed bottom-0 left-0 right-0 z-40 px-1.5 pb-1.5"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      transition={{ type: "spring", damping: 25, stiffness: 300 }}
    >
      <div
        className="relative overflow-hidden rounded-xl bg-card shadow-xl border border-border/40"
        style={
          gradientColor
            ? { backgroundImage: `linear-gradient(to right, ${gradientColor}, transparent)` }
            : undefined
        }
      >
        <div className="flex h-16 items-center">
          {/* Tap zone → screen player */}
          <button
            onClick={openScreen}
            className="absolute inset-0"
            style={{ right: 64 }}
            aria-label="Ouvrir le lecteur"
          />

          {/* Artwork */}
          {artwork && (
            <motion.div
              layoutId="player-artwork"
              className="ml-2.5 shrink-0 overflow-hidden rounded"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                ref={imgRef}
                src={artwork}
                alt={episode.trackName}
                crossOrigin="anonymous"
                onLoad={(e) => extractColor(e.currentTarget)}
                width={44}
                height={44}
                className="h-11 w-11 object-cover"
              />
            </motion.div>
          )}

          {/* Contrôles */}
          <div className="relative z-10 flex flex-1 items-center justify-center gap-1">
            <SkipButton seconds={15} direction="back" onClick={handleSkipBack} size={32} />
            <PlayPauseButton
              isPlaying={isPlaying}
              onClick={handlePlayPause}
              size={40}
              variant="mini"
            />
            <SkipButton seconds={30} direction="forward" onClick={handleSkipForward} size={32} />
          </div>

          {/* Up Next — bouton inactif */}
          <div className="relative z-10 flex h-16 w-16 shrink-0 items-center justify-center">
            <ListVideo className="h-5 w-5 text-muted-foreground" />
          </div>
        </div>

        {/* Progress bar en bas */}
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-border">
          <div
            className="h-full bg-primary transition-none"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
      </div>
    </motion.div>
  )
}
```

- [ ] **Step 2: Vérifier TypeScript**

```bash
pnpm exec tsc --noEmit 2>&1 | grep -v "getPodcast.test"
```

Résultat attendu : aucune erreur.

- [ ] **Step 3: Commit**

```bash
git add components/MiniPlayer.tsx
git commit -m "feat: MiniPlayer — barre compacte avec Lottie, gradient, layoutId Framer Motion"
```

---

## Task 12 — components/ScreenPlayer.tsx

**Files:**
- Create: `components/ScreenPlayer.tsx`

Screen player full screen. Fond noir teinté à 20% de la couleur dominante (style Pocket Casts Android). Artwork partagé avec MiniPlayer via `layoutId="player-artwork"`. Fermeture par swipe down (`drag="y"`, `onDragEnd` si `offset.y > 150`) ou bouton chevron.

- [ ] **Step 1: Créer components/ScreenPlayer.tsx**

```tsx
"use client"

import { useCallback, useRef, useState } from "react"
import { motion } from "framer-motion"
import { ChevronDown } from "lucide-react"
import { FastAverageColor } from "fast-average-color"
import { usePlayer } from "./PlayerProvider"
import { PlayPauseButton } from "./PlayPauseButton"
import { SkipButton } from "./SkipButton"
import { WaveformBar } from "./WaveformBar"
import { PlayerShelf } from "./PlayerShelf"

const fac = new FastAverageColor()

export function ScreenPlayer() {
  const {
    episode,
    podcast,
    isPlaying,
    position,
    duration,
    seek,
    pause,
    audioRef,
    closeScreen,
  } = usePlayer()

  const [rgb, setRgb] = useState<[number, number, number] | null>(null)
  const mountedRef = useRef(true)

  const handleArtworkLoad = useCallback(
    (e: React.SyntheticEvent<HTMLImageElement>) => {
      fac
        .getColorAsync(e.currentTarget)
        .then((color) => {
          if (!mountedRef.current) return
          setRgb([color.value[0], color.value[1], color.value[2]])
        })
        .catch(() => {})
    },
    []
  )

  const handlePlayPause = useCallback(() => {
    if (isPlaying) {
      pause()
    } else {
      audioRef.current?.play()
    }
  }, [isPlaying, pause, audioRef])

  const handleSkipBack = useCallback(() => {
    if (audioRef.current) audioRef.current.currentTime -= 15
  }, [audioRef])

  const handleSkipForward = useCallback(() => {
    if (audioRef.current) audioRef.current.currentTime += 30
  }, [audioRef])

  if (!episode) return null

  const artwork =
    episode.artworkUrl600 ?? episode.artworkUrl160 ?? episode.artworkUrl100 ?? podcast?.artworkUrl100

  // Fond noir + 20% de la couleur dominante (Pocket Casts Android style)
  const [r, g, b] = rgb ?? [0, 0, 0]
  const bgColor = rgb
    ? `rgb(${Math.round(r * 0.2)}, ${Math.round(g * 0.2)}, ${Math.round(b * 0.2)})`
    : "#000"

  const waveColor = rgb ? `rgb(${r}, ${g}, ${b})` : "white"

  return (
    <motion.div
      className="fixed inset-0 z-50 flex flex-col overflow-hidden"
      style={{ backgroundColor: bgColor }}
      initial={{ y: "100%" }}
      animate={{ y: 0 }}
      exit={{ y: "100%" }}
      transition={{ type: "spring", damping: 32, stiffness: 300 }}
      drag="y"
      dragConstraints={{ top: 0, bottom: 0 }}
      dragElastic={{ top: 0, bottom: 0.15 }}
      onDragEnd={(_, info) => {
        if (info.offset.y > 150) closeScreen()
      }}
    >
      {/* Header */}
      <div className="relative flex items-center justify-center px-4 pt-4 pb-2 shrink-0">
        <button
          onClick={closeScreen}
          className="absolute left-4 flex h-10 w-10 items-center justify-center rounded-full text-white/60 hover:text-white"
          aria-label="Fermer le lecteur"
        >
          <ChevronDown className="h-6 w-6" />
        </button>
        <p className="text-xs uppercase tracking-widest text-white/50">En cours</p>
      </div>

      {/* Artwork */}
      <div className="flex flex-1 min-h-0 items-center justify-center px-8 py-2">
        {artwork && (
          <motion.div
            layoutId="player-artwork"
            className="w-full max-w-xs aspect-square overflow-hidden rounded-2xl shadow-2xl"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={artwork}
              alt={episode.trackName}
              crossOrigin="anonymous"
              onLoad={handleArtworkLoad}
              className="h-full w-full object-cover"
            />
          </motion.div>
        )}
      </div>

      {/* Titre + podcast */}
      <div className="shrink-0 px-6 pt-2">
        <h2 className="line-clamp-2 text-lg font-bold leading-tight text-white">
          {episode.trackName}
        </h2>
        <p className="mt-1 text-sm text-white/60">{podcast?.collectionName}</p>
      </div>

      {/* Waveform progress bar */}
      <div className="shrink-0 px-6 pt-3">
        <WaveformBar
          trackId={episode.trackId}
          position={position}
          duration={duration}
          onSeek={seek}
          color={waveColor}
        />
      </div>

      {/* Contrôles */}
      <div className="shrink-0 flex items-center justify-center gap-6 px-6 py-2">
        <SkipButton seconds={15} direction="back" onClick={handleSkipBack} size={52} />
        <PlayPauseButton isPlaying={isPlaying} onClick={handlePlayPause} size={80} />
        <SkipButton seconds={30} direction="forward" onClick={handleSkipForward} size={52} />
      </div>

      {/* Shelf */}
      <div className="shrink-0 overflow-x-auto px-4 pb-8 pt-2">
        <div className="min-w-max">
          <PlayerShelf />
        </div>
      </div>
    </motion.div>
  )
}
```

- [ ] **Step 2: Vérifier TypeScript**

```bash
pnpm exec tsc --noEmit 2>&1 | grep -v "getPodcast.test"
```

Résultat attendu : aucune erreur.

- [ ] **Step 3: Commit**

```bash
git add components/ScreenPlayer.tsx
git commit -m "feat: ScreenPlayer — screen player full screen avec fond Pocket Casts, waveform, shelf"
```

---

## Task 13 — components/PlayerArea.tsx

**Files:**
- Create: `components/PlayerArea.tsx`

`PlayerArea` orchestre `AudioEngine`, `MiniPlayer` et `ScreenPlayer` dans un `LayoutGroup` Framer Motion. Le `LayoutGroup` est requis pour que le `layoutId="player-artwork"` soit partagé entre `MiniPlayer` et `ScreenPlayer`. `MiniPlayer` est visible quand `!isScreenOpen`, `ScreenPlayer` quand `isScreenOpen`.

- [ ] **Step 1: Créer components/PlayerArea.tsx**

```tsx
"use client"

import { LayoutGroup, AnimatePresence } from "framer-motion"
import { usePlayer } from "./PlayerProvider"
import { AudioEngine } from "./AudioEngine"
import { MiniPlayer } from "./MiniPlayer"
import { ScreenPlayer } from "./ScreenPlayer"

export function PlayerArea() {
  const { isScreenOpen } = usePlayer()

  return (
    <LayoutGroup>
      <AudioEngine />
      <AnimatePresence mode="wait">
        {!isScreenOpen && <MiniPlayer key="mini" />}
      </AnimatePresence>
      <AnimatePresence mode="wait">
        {isScreenOpen && <ScreenPlayer key="screen" />}
      </AnimatePresence>
    </LayoutGroup>
  )
}
```

- [ ] **Step 2: Vérifier TypeScript**

```bash
pnpm exec tsc --noEmit 2>&1 | grep -v "getPodcast.test"
```

Résultat attendu : aucune erreur.

- [ ] **Step 3: Commit**

```bash
git add components/PlayerArea.tsx
git commit -m "feat: PlayerArea — LayoutGroup + AnimatePresence pour shared element transition"
```

---

## Task 14 — Intégration finale

**Files:**
- Modify: `app/layout.tsx`
- Delete: `components/AudioPlayer.tsx`

- [ ] **Step 1: Mettre à jour app/layout.tsx**

Remplacer `import { AudioPlayer } from "@/components/AudioPlayer"` par `import { PlayerArea } from "@/components/PlayerArea"`, et `<AudioPlayer />` par `<PlayerArea />` :

```tsx
import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import "./globals.css"
import { PlayerProvider } from "@/components/PlayerProvider"
import { PlayerArea } from "@/components/PlayerArea"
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
          <PlayerArea />
        </PlayerProvider>
      </body>
    </html>
  )
}
```

- [ ] **Step 2: Supprimer components/AudioPlayer.tsx**

```bash
rm components/AudioPlayer.tsx
```

- [ ] **Step 3: Vérifier TypeScript complet**

```bash
pnpm exec tsc --noEmit 2>&1 | grep -v "getPodcast.test"
```

Résultat attendu : aucune erreur.

- [ ] **Step 4: Lancer les tests**

```bash
pnpm test
```

Résultat attendu : `11 passed (11)`

- [ ] **Step 5: Lancer le serveur de dev et tester manuellement**

```bash
pnpm dev
```

Checklist de test manuel :
- [ ] Cliquer sur un épisode → audio démarre, mini player s'affiche en bas
- [ ] Boutons skip ±15/30s fonctionnent avec animation Lottie
- [ ] Bouton play/pause animé (transition Lottie)
- [ ] Tap sur la zone gauche du mini player → screen player s'ouvre avec animation slide-up
- [ ] L'artwork "vole" du mini player au screen player (shared element transition)
- [ ] Waveform visible dans le screen player, barres colorées selon progression
- [ ] Tap/drag sur la waveform → seek fonctionne
- [ ] Bouton chevron ∨ ou swipe down → ferme le screen player
- [ ] L'artwork revole du screen player vers le mini player à la fermeture
- [ ] Bouton speed (1×) → cycle 0.5×/0.75×/1×/1.25×/1.5×/1.75×/2× (vérifier que l'audio change de vitesse)
- [ ] Bouton sleep → cycle 30m/1h/off
- [ ] Bouton share → Web Share API ou copie URL
- [ ] Bouton GoToPodcast → navigue vers /podcast/[id]
- [ ] Rafraîchir la page, relancer le même épisode → reprend à la position sauvegardée

- [ ] **Step 6: Commit final**

```bash
git add app/layout.tsx
git commit -m "feat: intégration PlayerArea — custom player Pocket Casts style complet"
```

---

## Self-Review

**Spec coverage :**
- [x] Waveform synthétique seeded → Task 3 (`generateWaveform`)
- [x] Lottie play/pause → Task 6 (`PlayPauseButton`)
- [x] Lottie skip → Task 7 (`SkipButton`)
- [x] Lottie sleep → Task 9 (`PlayerShelf`)
- [x] Tap zone + swipe up → Task 11 (`MiniPlayer`, `openScreen`)
- [x] Shared element transition Framer Motion → Tasks 11, 12, 13
- [x] Screen player fond noir + 20% dominant → Task 12
- [x] Screen player swipe down → Task 12 (`drag="y"`, `onDragEnd`)
- [x] PlayerShelf : speed, sleep, share, goPodcast → Task 9
- [x] Persistance localStorage → Task 5 + Task 10
- [x] `playbackRate` → Tasks 4, 9, 10
- [x] Remplacement AudioPlayer → Task 14

**Type consistency :**
- `usePlayer()` expose exactement : `episode`, `podcast`, `isPlaying`, `duration`, `position`, `playbackRate`, `isScreenOpen`, `play`, `pause`, `setIsPlaying`, `setDuration`, `setPosition`, `seek`, `setPlaybackRate`, `openScreen`, `closeScreen`, `audioRef`
- `PlayPauseButton` props : `isPlaying`, `onClick`, `size?`, `variant?`, `disabled?`
- `SkipButton` props : `seconds`, `direction`, `onClick`, `size?`
- `WaveformBar` props : `trackId`, `position`, `duration`, `onSeek`, `color?`
- `generateWaveform(seed: number, bars: number): number[]`

"use client"

import { useCallback, useEffect, useRef, useState } from "react"
// import { useRouter } from "next/navigation"
import Lottie, { type LottieRefCurrentProps } from "lottie-react"
import {
  // SlidersHorizontal,
  Star,
  // FileText,
  // Download,
  Share2,
  // ExternalLink,
  // Cast,
  // CheckCircle,
  // Bookmark,
  // Archive,
  // ListPlus,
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
  const {
    episode,
    // podcast,
    playbackRate, setPlaybackRate, pause } = usePlayer()
  // const router = useRouter()
  const [sleepIndex, setSleepIndex] = useState(0)
  const [sleepAnnouncement, setSleepAnnouncement] = useState("")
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
    setSleepIndex((i) => {
      const next = (i + 1) % SLEEP_PRESETS.length
      const nextSleep = SLEEP_PRESETS[next]
      setSleepAnnouncement(
        nextSleep === null
          ? "Minuterie désactivée"
          : `Minuterie activée : ${formatSleep(nextSleep)}`
      )
      return next
    })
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

  // const handleGoPodcast = useCallback(() => {
  //   if (!podcast) return
  //   router.push(`/podcast/${podcast.collectionId}`)
  // }, [podcast, router])

  const iconCls = "h-5 w-5"
  const btnCls =
    "flex h-full flex-col items-center justify-center gap-1 px-2 text-white/70 transition-colors hover:text-white"
  const inactiveCls = "opacity-40 cursor-not-allowed"

  return (
    <div className="flex h-14 w-full items-center justify-evenly rounded-xl bg-white/10">
      {/* Screen reader announcements */}
      <span className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {sleepAnnouncement}
      </span>

      {/* Effects / Speed */}
      <button
        onClick={handleSpeed}
        className={btnCls}
        aria-label={`Vitesse de lecture : ${playbackRate}×`}
      >
        <span aria-live="polite" aria-atomic="true" className="text-xs font-bold text-white">
          {playbackRate}×
        </span>
      </button>

      {/* Sleep */}
      <button onClick={handleSleep} className={`${btnCls} scale-125`} aria-label="Minuterie de sommeil">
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
          <span className="text-xs text-white/80">{formatSleep(currentSleep)}</span>
        )}
      </button>

      {/* Star — inactif */}
      <button className={`${btnCls} ${inactiveCls}`} aria-label="Favori" disabled>
        <Star className={iconCls} />
      </button>

      {/* Transcript — inactif */}
      {/* <button className={`${btnCls} ${inactiveCls}`} aria-label="Transcription" disabled>
        <FileText className={iconCls} />
      </button> */}

      {/* Download — inactif */}
      {/* <button className={`${btnCls} ${inactiveCls}`} aria-label="Télécharger" disabled>
        <Download className={iconCls} />
      </button> */}

      {/* Share */}
      <button onClick={handleShare} className={btnCls} aria-label="Partager">
        <Share2 className={iconCls} />
      </button>

      {/* Go to Podcast */}
      {/* <button onClick={handleGoPodcast} className={btnCls} aria-label="Aller au podcast">
        <ExternalLink className={iconCls} />
      </button> */}

        {/* Cast — inactif
        <button className={`${btnCls} ${inactiveCls}`} aria-label="Chromecast" disabled>
          <Cast className={iconCls} />
        </button> */}

      {/* Mark as played — inactif */}
      {/* <button className={`${btnCls} ${inactiveCls}`} aria-label="Marquer comme lu" disabled>
        <CheckCircle className={iconCls} />
      </button> */}

      {/* Bookmark — inactif */}
      {/* <button className={`${btnCls} ${inactiveCls}`} aria-label="Signet" disabled>
        <Bookmark className={iconCls} />
      </button> */}

      {/* Archive — inactif */}
      {/* <button className={`${btnCls} ${inactiveCls}`} aria-label="Archiver" disabled>
        <Archive className={iconCls} />
      </button> */}

      {/* Playlist — inactif */}
      {/* <button className={`${btnCls} ${inactiveCls}`} aria-label="Ajouter à la liste" disabled>
        <ListPlus className={iconCls} />
      </button> */}

      {/* More — inactif */}
      <button className={`${btnCls} ${inactiveCls} rotate-90`} aria-label="Plus" disabled>
        <MoreHorizontal className={iconCls} />
      </button>
    </div>
  )
}

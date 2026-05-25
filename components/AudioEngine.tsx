"use client"

import { useCallback, useEffect, useRef } from "react"
import { usePlayer } from "./PlayerProvider"
import { usePlaybackPersistence } from "@/hooks/usePlaybackPersistence"
import { upgradeArtwork } from "@/lib/utils"
import type { Episode, Podcast } from "@/lib/getPodcast"

function buildMediaMetadata(episode: Episode, podcast: Podcast): MediaMetadata {
  const artwork: MediaImage[] = []
  // Track which field supplies the small image to set the correct sizes hint
  const url100 = podcast.artworkUrl100 || episode.artworkUrl100
  const small = url100 || episode.artworkUrl160
  const smallSizes = url100 ? "100x100" : "160x160"
  // Prefer the explicit 600-px field; fall back to upgradeArtwork only when the
  // iTunes dimension pattern is present (i.e. upgradeArtwork actually changes the URL)
  const upgraded = upgradeArtwork(small)
  const big = podcast.artworkUrl600 || (upgraded !== small ? upgraded : undefined)
  if (small) artwork.push({ src: small, sizes: smallSizes, type: "image/jpeg" })
  if (big && big !== small) artwork.push({ src: big, sizes: "600x600", type: "image/jpeg" })
  return new MediaMetadata({
    title:  episode.trackName,
    artist: podcast.artistName,
    album:  podcast.collectionName,
    artwork,
  })
}

export function AudioEngine() {
  const {
    episode,
    podcast,
    audioRef,
    isPlaying,
    playbackRate,
    setIsPlaying,
    setDuration,
    setPosition,
  } = usePlayer()

  usePlaybackPersistence(audioRef, episode)

  // Sync playbackRate → audio element
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate
    }
  }, [playbackRate, audioRef])

  // MediaSession metadata — set eagerly when episode/podcast change
  useEffect(() => {
    if (!episode || !podcast || !("mediaSession" in navigator)) return
    try {
      navigator.mediaSession.metadata = buildMediaMetadata(episode, podcast)
    } catch {}
  }, [episode, podcast])

  // MediaSession action handlers — guarded on episode so they don't hijack OS
  // controls before any audio is loaded; re-registered when the episode changes
  useEffect(() => {
    if (!episode || !("mediaSession" in navigator)) return

    navigator.mediaSession.setActionHandler("play", () => { audioRef.current?.play() })
    navigator.mediaSession.setActionHandler("pause", () => { audioRef.current?.pause() })
    navigator.mediaSession.setActionHandler("seekbackward", (d) => {
      if (audioRef.current)
        audioRef.current.currentTime = Math.max(0, audioRef.current.currentTime - (d.seekOffset ?? 15))
    })
    navigator.mediaSession.setActionHandler("seekforward", (d) => {
      if (audioRef.current) {
        const { currentTime, duration } = audioRef.current
        const offset = d.seekOffset ?? 30
        audioRef.current.currentTime = isFinite(duration) ? Math.min(currentTime + offset, duration) : currentTime + offset
      }
    })
    navigator.mediaSession.setActionHandler("seekto", (d) => {
      if (d.seekTime != null && audioRef.current) {
        const { duration } = audioRef.current
        audioRef.current.currentTime = isFinite(duration)
          ? Math.min(Math.max(0, d.seekTime), duration)
          : Math.max(0, d.seekTime)
      }
    })

    return () => {
      for (const action of ["play", "pause", "seekbackward", "seekforward", "seekto"] as const) {
        try { navigator.mediaSession.setActionHandler(action, null) } catch {}
      }
    }
  }, [audioRef, episode])

  // Sync playbackState → mediaSession; reset to "none" on unmount or when no episode
  useEffect(() => {
    if (!("mediaSession" in navigator)) return
    if (!episode) {
      navigator.mediaSession.playbackState = "none"
      return
    }
    navigator.mediaSession.playbackState = isPlaying ? "playing" : "paused"
    return () => {
      navigator.mediaSession.playbackState = "none"
    }
  }, [isPlaying, episode])

  const lastUpdateRef = useRef(0)
  const handleTimeUpdate = useCallback(() => {
    const now = performance.now()
    if (now - lastUpdateRef.current < 250) return
    lastUpdateRef.current = now
    const audio = audioRef.current
    if (!audio) return
    setPosition(audio.currentTime)
    if ("mediaSession" in navigator) {
      const d = audio.duration
      if (isFinite(d) && d > 0) {
        try {
          navigator.mediaSession.setPositionState({
            duration: d,
            position: Math.min(audio.currentTime, d),
            playbackRate: audio.playbackRate,
          })
        } catch {}
      }
    }
  }, [audioRef, setPosition])

  const handleDurationChange = useCallback(() => {
    if (audioRef.current) {
      const d = audioRef.current.duration
      setDuration(isFinite(d) ? d : 0)
    }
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

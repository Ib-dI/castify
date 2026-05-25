"use client"

import { useCallback, useEffect, useRef } from "react"
import { usePlayer } from "./PlayerProvider"
import { usePlaybackPersistence } from "@/hooks/usePlaybackPersistence"
import { upgradeArtwork } from "@/lib/utils"
import type { Episode, Podcast } from "@/lib/getPodcast"

function buildMediaMetadata(episode: Episode, podcast: Podcast): MediaMetadata {
  const artwork: MediaImage[] = []
  const small = podcast.artworkUrl100 || episode.artworkUrl100 || episode.artworkUrl160
  const big   = podcast.artworkUrl600 ?? upgradeArtwork(small)
  if (small) artwork.push({ src: small, sizes: "100x100", type: "image/jpeg" })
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

  // MediaSession action handlers — set once, closures always read the live ref
  useEffect(() => {
    if (!("mediaSession" in navigator)) return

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
      if (d.seekTime != null && audioRef.current) audioRef.current.currentTime = d.seekTime
    })

    return () => {
      for (const action of ["play", "pause", "seekbackward", "seekforward", "seekto"] as const) {
        try { navigator.mediaSession.setActionHandler(action, null) } catch {}
      }
    }
  }, [audioRef])

  // Sync playbackState → mediaSession
  useEffect(() => {
    if (!("mediaSession" in navigator)) return
    navigator.mediaSession.playbackState = isPlaying ? "playing" : "paused"
  }, [isPlaying])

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
            position: audio.currentTime,
            playbackRate: audio.playbackRate,
          })
        } catch {}
      }
    }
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
      onPlay={() => {
        setIsPlaying(true)
        if ("mediaSession" in navigator && episode && podcast) {
          try { navigator.mediaSession.metadata = buildMediaMetadata(episode, podcast) } catch {}
        }
      }}
      onPause={() => setIsPlaying(false)}
      onEnded={() => setIsPlaying(false)}
      onTimeUpdate={handleTimeUpdate}
      onDurationChange={handleDurationChange}
      className="hidden"
    />
  )
}

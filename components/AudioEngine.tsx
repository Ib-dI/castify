"use client"

import { useCallback, useEffect, useRef } from "react"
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

  const lastUpdateRef = useRef(0)
  const handleTimeUpdate = useCallback(() => {
    const now = performance.now()
    if (now - lastUpdateRef.current < 250) return
    lastUpdateRef.current = now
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

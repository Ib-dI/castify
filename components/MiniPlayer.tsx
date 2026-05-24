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

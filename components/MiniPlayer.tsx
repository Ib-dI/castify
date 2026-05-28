"use client"

import { fac } from "@/lib/colorExtractor"
import { upgradeArtwork } from "@/lib/utils"
import { motion, type PanInfo } from "framer-motion"
import { ListVideo } from "lucide-react"
import { startTransition, useCallback, useEffect, useRef, useState } from "react"
import { usePlayer } from "./PlayerProvider"
import { PlayPauseButton } from "./PlayPauseButton"
import { SkipButton } from "./SkipButton"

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
    startTransition(() => setGradientColor(null))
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

  const handleSwipeUp = useCallback(
    (_: PointerEvent, info: PanInfo) => {
      if (info.offset.y < -50 || info.velocity.y < -400) {
        openScreen()
      }
    },
    [openScreen]
  )

  if (!episode) return null

  const artwork =
    podcast?.artworkUrl600 ??
    upgradeArtwork(episode.artworkUrl160) ??
    upgradeArtwork(episode.artworkUrl100) ??
    podcast?.artworkUrl100

  const progress = duration > 0 ? position / duration : 0

  return (
    <motion.div
      className="fixed bottom-0 left-0 right-0 z-40 px-1.5 pb-1.5"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      transition={{ type: "spring", damping: 25, stiffness: 300 }}
      drag="y"
      dragConstraints={{ top: 0, bottom: 0 }}
      dragElastic={{ top: 0.4, bottom: 0 }}
      dragMomentum={false}
      dragTransition={{ bounceStiffness: 400, bounceDamping: 30 }}
      onDragEnd={handleSwipeUp}
    >
      <div
        className="relative max-w-225 mx-auto overflow-hidden rounded-xl bg-card shadow-xl border border-border/40"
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
            className="absolute inset-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
          <div className="relative z-10 flex flex-1 items-center justify-center gap-1 sm:gap-12">
            <SkipButton seconds={15} direction="back" onClick={handleSkipBack} size={44} />
            <PlayPauseButton
              isPlaying={isPlaying}
              onClick={handlePlayPause}
              size={56}
              circleColor="white"
              iconColor="rgba(0,0,0,0.75)"
            />
            <SkipButton seconds={30} direction="forward" onClick={handleSkipForward} size={44} />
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

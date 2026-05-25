"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { motion, useAnimation, useDragControls, type PanInfo } from "framer-motion"
import { ChevronDown } from "lucide-react"
import { fac } from "@/lib/colorExtractor"
import { upgradeArtwork } from "@/lib/utils"
import { usePlayer } from "./PlayerProvider"
import { PlayPauseButton } from "./PlayPauseButton"
import { SkipButton } from "./SkipButton"
import { WaveformBar } from "./WaveformBar"
import { PlayerShelf } from "./PlayerShelf"
import { SiriGradient } from "./SiriGradient"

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
  const controls = useAnimation()
  const dragControls = useDragControls()

  const startDismiss = useCallback(
    (e: React.PointerEvent) => dragControls.start(e),
    [dragControls]
  )

  useEffect(() => {
    void controls.start({ y: 0, transition: { type: "spring", damping: 32, stiffness: 300 } })
  }, [controls])

  const handleClose = useCallback(async () => {
    await controls.start({ y: "100%", transition: { type: "tween", ease: [0.4, 0, 0.6, 1], duration: 0.42 } })
    closeScreen()
  }, [controls, closeScreen])

  const handleDragEnd = useCallback(
    async (_: PointerEvent, info: PanInfo) => {
      if (info.offset.y > 80 || info.velocity.y > 400) {
        await handleClose()
      } else {
        void controls.start({ y: 0, transition: { type: "spring", damping: 25, stiffness: 400 } })
      }
    },
    [controls, handleClose]
  )

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") void handleClose() }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [handleClose])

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
    podcast?.artworkUrl600 ??
    upgradeArtwork(episode.artworkUrl160) ??
    upgradeArtwork(episode.artworkUrl100) ??
    podcast?.artworkUrl100

  const [r, g, b] = rgb ?? [0, 0, 0]
  const bgColor = rgb
    ? `rgb(${Math.round(r * 0.15)}, ${Math.round(g * 0.15)}, ${Math.round(b * 0.15)})`
    : "oklch(0.08 0.005 240)"

  const waveColor = rgb ? `rgb(${r}, ${g}, ${b})` : "white"

  return (
    <motion.div
      className="fixed inset-0 z-50 overflow-hidden"
      style={{ backgroundColor: bgColor }}
      initial={{ y: "100%" }}
      animate={controls}
      exit={{ y: "100%", transition: { duration: 0 } }}
      drag="y"
      dragControls={dragControls}
      dragListener={false}
      dragConstraints={{ top: 0 }}
      dragElastic={{ top: 0.05 }}
      dragMomentum={false}
      onDragEnd={handleDragEnd}
    >
      {/* Siri gradient — behind content, overrides *:max-w-225 via inline style */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ maxWidth: "none", margin: 0 }}
      >
        <SiriGradient rgb={rgb} isPlaying={isPlaying} />
      </div>

      {/* Content — z-10 ensures it paints above the absolute gradient */}
      <div className="relative z-10 flex flex-col *:max-w-225 *:mx-auto justify-center h-full overflow-hidden">
        {/* Header — drag zone */}
        <div
          className="w-full relative flex items-center justify-center px-4 py-1 shrink-0 cursor-grab active:cursor-grabbing select-none touch-none"
          onPointerDown={startDismiss}
        >
          <button
            onClick={() => void handleClose()}
            onPointerDown={(e) => e.stopPropagation()}
            className="absolute left-2 -top-1 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-white/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
            aria-label="Fermer le lecteur"
          >
            <ChevronDown className="h-6 w-6" />
          </button>
          <p className="text-xs uppercase tracking-widest text-white/50">En cours</p>
        </div>

        {/* Artwork — drag zone */}
        <div
          className="shrink-0 flex justify-center px-8 py-1 cursor-grab active:cursor-grabbing select-none touch-none"
          onPointerDown={startDismiss}
        >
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
        <div className="shrink-0 px-6">
          <h2 className="line-clamp-2 text-xl font-bold leading-tight font-libre-baskerville text-white">
            {episode.trackName}
          </h2>
          <p className="mt-1 text-sm font-medium text-white/50">{podcast?.collectionName}</p>
        </div>

        {/* Waveform */}
        <div className="shrink-0 px-6 w-full">
          <WaveformBar
            trackId={episode.trackId}
            position={position}
            duration={duration}
            onSeek={seek}
            color={waveColor}
          />
        </div>

        {/* Contrôles */}
        <div className="shrink-0 flex items-center justify-center gap-8 px-6">
          <SkipButton seconds={15} direction="back" onClick={handleSkipBack} size={52} />
          <PlayPauseButton isPlaying={isPlaying} onClick={handlePlayPause} size={72} circleColor="white" iconColor={bgColor} />
          <SkipButton seconds={30} direction="forward" onClick={handleSkipForward} size={52} />
        </div>

        {/* Shelf — prend l'espace restant */}
        <div className="flex-1 min-h-0 w-full relative">
          <div className="px-4 pb-8 pt-2 h-full">
            <div className="min-w-max">
              <PlayerShelf />
            </div>
          </div>
          {/* Fade right — hint de scroll */}
          {/* <div
            className="pointer-events-none absolute inset-y-0 right-0 w-10"
            style={{ background: `linear-gradient(to right, transparent, ${bgColor})` }}
          /> */}
        </div>
      </div>
    </motion.div>
  )
}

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
    episode.artworkUrl160 ?? episode.artworkUrl100 ?? podcast?.artworkUrl100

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

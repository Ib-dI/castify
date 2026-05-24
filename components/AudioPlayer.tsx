"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Image from "next/image"
import { FastAverageColor } from "fast-average-color"
import { usePlayer } from "./PlayerProvider"

const fac = new FastAverageColor()
const GRADIENT_ALPHA = 0.45

export function AudioPlayer() {
  const { episode, podcast, audioRef, setIsPlaying } = usePlayer()
  const [gradientColor, setGradientColor] = useState<string | null>(null)
  const mountedRef = useRef(true)
  const artworkWrapperRef = useRef<HTMLDivElement>(null)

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
      .catch((err) => {
        if (process.env.NODE_ENV === "development") {
          console.warn("[AudioPlayer] color extraction failed", err)
        }
      })
  }, [])

  // Reset on episode change and handle cached artwork
  useEffect(() => {
    setGradientColor(null)
    const img = artworkWrapperRef.current?.querySelector("img")
    if (img?.complete && img.naturalWidth > 0) {
      extractColor(img)
    }
  }, [episode?.trackId, extractColor])

  const handleArtworkLoad = useCallback(
    (e: React.SyntheticEvent<HTMLImageElement>) => {
      extractColor(e.currentTarget)
    },
    [extractColor]
  )

  if (!episode) return null

  const artwork =
    episode.artworkUrl160 ??
    episode.artworkUrl100 ??
    podcast?.artworkUrl100

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-50 border-t bg-card shadow-xl"
      style={
        gradientColor
          ? { backgroundImage: `linear-gradient(to right, ${gradientColor}, transparent)` }
          : undefined
      }
    >
      <div className="mx-auto flex max-w-225 items-center gap-3 p-3">
        {artwork && (
          <div ref={artworkWrapperRef}>
            <Image
              src={artwork}
              alt={episode.trackName}
              width={48}
              height={48}
              className="shrink-0 rounded"
              crossOrigin="anonymous"
              onLoad={handleArtworkLoad}
            />
          </div>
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

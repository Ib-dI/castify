"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Image from "next/image"
import { fac } from "@/lib/colorExtractor"
import { upgradeArtwork } from "@/lib/utils"
import type { Podcast } from "@/lib/getPodcast"

interface PodcastHeaderProps {
  podcast: Podcast
  onColorExtracted?: (rgb: [number, number, number]) => void
}

export function PodcastHeader({ podcast, onColorExtracted }: PodcastHeaderProps) {
  const [isDark, setIsDark] = useState<boolean | null>(null)
  const mountedRef = useRef(true)
  const blurImgRef = useRef<HTMLImageElement>(null)

  useEffect(() => {
    mountedRef.current = true
    return () => { mountedRef.current = false }
  }, [])

  const extractColor = useCallback((img: HTMLImageElement) => {
    fac
      .getColorAsync(img)
      .then((color) => {
        if (!mountedRef.current) return
        setIsDark(color.isDark)
        onColorExtracted?.([color.value[0], color.value[1], color.value[2]])
      })
      .catch((err) => {
        if (process.env.NODE_ENV === "development") {
          console.warn("[PodcastHeader] color extraction failed", err)
        }
      })
  }, [onColorExtracted])

  // Reset on podcast change; handle images already in cache
  useEffect(() => {
    const resetTimeout = window.setTimeout(() => {
      setIsDark(null)
    }, 0)

    const img = blurImgRef.current
    if (img?.complete && img.naturalWidth > 0) {
      extractColor(img)
    }

    return () => {
      window.clearTimeout(resetTimeout)
    }
  }, [podcast.collectionId, extractColor])

  const handleBlurLoad = useCallback(
    (e: React.SyntheticEvent<HTMLImageElement>) => {
      extractColor(e.currentTarget)
    },
    [extractColor]
  )

  const blurSrc = podcast.artworkUrl600 ?? upgradeArtwork(podcast.artworkUrl100) ?? podcast.artworkUrl100
  const artworkSrc = podcast.artworkUrl600 ?? upgradeArtwork(podcast.artworkUrl100) ?? podcast.artworkUrl100

  // Stronger overlay on light artwork (isDark=false) to keep white text readable
  const overlayOpacity = isDark === false ? "bg-black/45" : "bg-black/20"

  return (
    <div className="relative overflow-hidden rounded-xl">
      {/* Blurred background — native img to avoid next/image wrapper constraints */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={blurImgRef}
        src={blurSrc}
        alt=""
        aria-hidden="true"
        crossOrigin="anonymous"
        onLoad={handleBlurLoad}
        className="absolute inset-0 h-full w-full scale-125 object-cover blur-2xl"
      />

      {/* Contrast overlay */}
      <div className={`absolute inset-0 ${overlayOpacity}`} />

      {/* Content */}
      <div className="relative flex items-start gap-4 p-4 text-white">
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl shadow-lg">
          <Image
            src={artworkSrc}
            alt={podcast.collectionName}
            fill
            sizes="96px"
            className="object-cover"
            crossOrigin="anonymous"
          />
        </div>
        <div className="min-w-0">
          <h1 className="text-xl font-bold leading-tight font-libre-baskerville">
            {podcast.collectionName}
          </h1>
          <p className="mt-1 text-sm text-white/70">{podcast.artistName}</p>
          {podcast.primaryGenreName && (
            <span className="mt-2 inline-block rounded-full bg-white/20 px-2.5 py-0.5 text-xs text-white ">
              {podcast.primaryGenreName}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

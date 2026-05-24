"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Image from "next/image"
import { FastAverageColor } from "fast-average-color"
import type { Podcast } from "@/lib/getPodcast"

interface PodcastHeaderProps {
  podcast: Podcast
}

const GRADIENT_ALPHA = 0.45

export function PodcastHeader({ podcast }: PodcastHeaderProps) {
  const [gradientColor, setGradientColor] = useState<string | null>(null)
  const mountedRef = useRef(true)
  const facRef = useRef<FastAverageColor | null>(null)

  useEffect(() => {
    facRef.current = new FastAverageColor()
    return () => {
      facRef.current?.destroy()
      facRef.current = null
      mountedRef.current = false
    }
  }, [])

  useEffect(() => {
    setGradientColor(null)
  }, [podcast.collectionId])

  const handleLoad = useCallback((e: React.SyntheticEvent<HTMLImageElement>) => {
    if (!facRef.current) return
    facRef.current
      .getColorAsync(e.currentTarget)
      .then((color) => {
        if (!mountedRef.current) return
        const [r, g, b] = color.value
        setGradientColor(`rgba(${r}, ${g}, ${b}, ${GRADIENT_ALPHA})`)
      })
      .catch((err) => {
        if (process.env.NODE_ENV === 'development') {
          console.warn('[PodcastHeader] color extraction failed', err)
        }
      })
  }, [])

  const artworkSrc = podcast.artworkUrl600 ?? podcast.artworkUrl100

  return (
    <div
      className="flex items-start gap-4 rounded-xl p-4"
      style={
        gradientColor
          ? { backgroundImage: `linear-gradient(to bottom, ${gradientColor}, transparent)` }
          : undefined
      }
    >
      <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl shadow">
        <Image
          src={artworkSrc}
          alt={podcast.collectionName}
          fill
          sizes="96px"
          className="object-cover"
          crossOrigin="anonymous"
          onLoad={handleLoad}
        />
      </div>
      <div className="min-w-0">
        <h1 className="text-xl font-bold leading-tight">{podcast.collectionName}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{podcast.artistName}</p>
        {podcast.primaryGenreName && (
          <span className="mt-2 inline-block rounded-full bg-muted px-2.5 py-0.5 text-xs">
            {podcast.primaryGenreName}
          </span>
        )}
      </div>
    </div>
  )
}

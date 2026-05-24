"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { FastAverageColor } from "fast-average-color"
import type { Podcast } from "@/lib/getPodcast"

interface Props {
  podcast: Podcast
}

const fac = new FastAverageColor()

export function PodcastHeader({ podcast }: Props) {
  const [gradientColor, setGradientColor] = useState<string | null>(null)

  useEffect(() => {
    setGradientColor(null)
  }, [podcast.collectionId])

  function handleLoad(e: React.SyntheticEvent<HTMLImageElement>) {
    fac
      .getColorAsync(e.currentTarget)
      .then((color) => {
        const [r, g, b] = color.value
        setGradientColor(`rgba(${r}, ${g}, ${b}, 0.45)`)
      })
      .catch(() => {})
  }

  return (
    <div
      className="flex items-start gap-4 rounded-xl p-4 transition-all duration-700"
      style={
        gradientColor
          ? { backgroundImage: `linear-gradient(to bottom, ${gradientColor}, transparent)` }
          : undefined
      }
    >
      {podcast.artworkUrl600 && (
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl shadow">
          <Image
            src={podcast.artworkUrl600}
            alt={podcast.collectionName}
            fill
            sizes="96px"
            className="object-cover"
            crossOrigin="anonymous"
            onLoad={handleLoad}
          />
        </div>
      )}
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

"use client"

import { useState, useCallback } from "react"
import { PodcastHeader } from "@/components/PodcastHeader"
import { EpisodeList } from "@/components/EpisodeList"
import type { Episode, Podcast } from "@/lib/getPodcast"

interface Props {
  podcast: Podcast
  items: Array<{ episode: Episode; podcast: Podcast }>
}

export function PodcastPageClient({ podcast, items }: Props) {
  const [rgb, setRgb] = useState<[number, number, number] | null>(null)

  const handleColorExtracted = useCallback((color: [number, number, number]) => {
    setRgb(color)
  }, [])

  const gradientColor = rgb
    ? `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.18)`
    : null

  return (
    <div className="relative isolate">

      <div className="flex flex-col gap-6">
        <PodcastHeader podcast={podcast} onColorExtracted={handleColorExtracted} />
        {items.length === 0 ? (
          <p className="text-center text-muted-foreground">Aucun épisode disponible</p>
        ) : (
          <section>
            <h2 className="mb-2 text-sm font-semibold text-muted-foreground uppercase tracking-wide">
              Épisodes ({items.length})
            </h2>
            <EpisodeList items={items} />
          </section>
        )}
      </div>
    </div>
  )
}

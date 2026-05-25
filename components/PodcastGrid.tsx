import { PodcastCard } from "./PodcastCard"
import type { Podcast } from "@/lib/getPodcast"

interface PodcastGridProps {
  podcasts: Podcast[]
  showRanks?: boolean
}

export function PodcastGrid({ podcasts, showRanks = false }: PodcastGridProps) {
  if (podcasts.length === 0)
    return (
      <p className="py-12 text-center text-sm text-muted-foreground">
        Aucune tendance disponible pour cette région.
      </p>
    )

  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
      {podcasts.map((podcast, index) => (
        <PodcastCard
          key={podcast.collectionId}
          podcast={podcast}
          rank={showRanks ? index + 1 : undefined}
          priority={index < 5}
        />
      ))}
    </div>
  )
}

import { PodcastCard } from "./PodcastCard"
import type { Podcast } from "@/lib/getPodcast"

interface PodcastGridProps {
  podcasts: Podcast[]
}

export function PodcastGrid({ podcasts }: PodcastGridProps) {
  if (podcasts.length === 0) return null

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
      {podcasts.map((podcast, index) => (
        <PodcastCard key={podcast.collectionId} podcast={podcast} priority={index < 5} />
      ))}
    </div>
  )
}

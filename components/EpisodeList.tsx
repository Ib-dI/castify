import { EpisodeRow } from "./EpisodeRow"
import type { Episode, Podcast } from "@/lib/getPodcast"

interface EpisodeListItem {
  episode: Episode
  podcast: Podcast
}

interface EpisodeListProps {
  items: EpisodeListItem[]
}

export function EpisodeList({ items }: EpisodeListProps) {
  return (
    <div className="divide-y divide-border">
      {items.map(({ episode, podcast }) => (
        <EpisodeRow
          key={episode.trackId}
          episode={episode}
          podcast={podcast}
        />
      ))}
    </div>
  )
}

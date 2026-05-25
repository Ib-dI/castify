import Image from "next/image"
import Link from "next/link"
import type { Podcast } from "@/lib/getPodcast"

interface PodcastCardProps {
  podcast: Podcast
  priority?: boolean
}

export function PodcastCard({ podcast, priority = false }: PodcastCardProps) {
  const artwork = podcast.artworkUrl600 ?? podcast.artworkUrl100

  return (
    <Link
      href={`/podcast/${podcast.collectionId}`}
      className="group flex flex-col gap-2 rounded-xl p-2 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="relative aspect-square w-full overflow-hidden rounded-lg shadow-sm">
        <Image
          src={artwork}
          alt={podcast.collectionName}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
          className="object-cover"
          priority={priority}
        />
      </div>
      <div className="px-1">
        {podcast.primaryGenreName && (
          <span className="mb-0.5 inline-block text-[10px] font-semibold uppercase tracking-wider text-primary/70">
            {podcast.primaryGenreName}
          </span>
        )}
        <p className="font-libre-baskervilleS line-clamp-2 text-sm leading-snug">
          {podcast.collectionName}
        </p>
        <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
          {podcast.artistName}
        </p>
      </div>
    </Link>
  )
}

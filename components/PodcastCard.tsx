import Image from "next/image"
import Link from "next/link"
import type { Podcast } from "@/lib/getPodcast"

interface PodcastCardProps {
  podcast: Podcast
  rank?: number
  priority?: boolean
}

function RankBadge({ rank }: { rank: number }) {
  const fontSize = rank >= 100 ? 6 : rank >= 10 ? 8 : 10
  return (
    <svg
      role="img"
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="drop-shadow"
      aria-label={`#${rank}`}
    >
      {/*
        12-point rounded starburst — outer r=10.5 inner r=7.5 center (12,12)
        Quadratic bezier sur les midpoints : zéro angle vif sur pointes et creux
      */}
      <path
        d="M11.03,3.13 Q12,1.5 12.97,3.13 Q13.94,4.76 15.6,3.84 Q17.25,2.91 17.28,4.81 Q17.3,6.7 19.2,6.73 Q21.09,6.75 20.17,8.41 Q19.24,10.06 20.87,11.03 Q22.5,12 20.87,12.97 Q19.24,13.94 20.17,15.6 Q21.09,17.25 19.2,17.28 Q17.3,17.3 17.28,19.2 Q17.25,21.09 15.6,20.17 Q13.94,19.24 12.97,20.87 Q12,22.5 11.03,20.87 Q10.06,19.24 8.41,20.17 Q6.75,21.09 6.73,19.2 Q6.7,17.3 4.81,17.28 Q2.91,17.25 3.84,15.6 Q4.76,13.94 3.13,12.97 Q1.5,12 3.13,11.03 Q4.76,10.06 3.84,8.41 Q2.91,6.75 4.81,6.73 Q6.7,6.7 6.73,4.81 Q6.75,2.91 8.41,3.84 Q10.06,4.76 11.03,3.13 Z"
        style={{ fill: "oklch(0.78 0.20 65)" }}
      />
      <text
        x="12"
        y="12"
        textAnchor="middle"
        dominantBaseline="central"
        style={{ fill: "oklch(0.12 0.04 45)" }}
        fontSize={fontSize}
        fontWeight="bold"
        fontFamily="system-ui, -apple-system, sans-serif"
      >
        {rank}
      </text>
    </svg>
  )
}

export function PodcastCard({ podcast, rank, priority = false }: PodcastCardProps) {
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
        {rank !== undefined && (
          <div className="absolute bottom-2 right-2 pointer-events-none">
            <RankBadge rank={rank} />
          </div>
        )}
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

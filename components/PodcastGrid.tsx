import { PodcastCard } from "./PodcastCard"
import type { Podcast } from "@/lib/getPodcast"

interface PodcastGridProps {
  podcasts: Podcast[]
  showRanks?: boolean
  layout?: "default" | "ecosystem"
}

export function PodcastGrid({ podcasts, showRanks = false, layout = "default" }: PodcastGridProps) {
  if (podcasts.length === 0)
    return (
      <p
        className="py-12 text-center text-sm"
        style={{ color: "var(--hm-ink-muted)" }}
      >
        Aucune tendance disponible pour cette région.
      </p>
    )

  if (layout === "ecosystem" && podcasts.length >= 5) {
    const [featured, ...rest] = podcasts
    const gridItems = rest.slice(0, 8)
    const overflow = rest.slice(8)

    return (
      <div className="flex flex-col gap-4">
        {/* Ecosystem layout: featured large + grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 items-start">
          {/* Featured — spans 2 cols / 2 rows on sm+ */}
          <div className="col-span-2 sm:col-span-1 sm:row-span-2 md:col-span-2">
            <PodcastCard
              podcast={featured}
              rank={showRanks ? 1 : undefined}
              priority
              featured
            />
          </div>

          {/* Regular cards — fill remaining slots */}
          {gridItems.map((podcast, index) => (
            <PodcastCard
              key={podcast.collectionId}
              podcast={podcast}
              rank={showRanks ? index + 2 : undefined}
              priority={index < 3}
            />
          ))}
        </div>

        {/* Overflow cards — uniform smaller grid */}
        {overflow.length > 0 && (
          <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {overflow.map((podcast, index) => (
              <PodcastCard
                key={podcast.collectionId}
                podcast={podcast}
                rank={showRanks ? index + 10 : undefined}
              />
            ))}
          </div>
        )}
      </div>
    )
  }

  // Default uniform grid (used on search page, podcast page, etc.)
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

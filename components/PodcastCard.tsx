/* Hallmark · component: podcast-card · genre: atmospheric · theme: Bloom
 * states: default · hover · focus · active · disabled(n/a) · loading(n/a) · error(n/a) · success(n/a)
 * contrast: pass (46–50) · tokens: pass (58) · outlier: Berkeley Mono — 0 slots here
 */
import Image from "next/image"
import Link from "next/link"
import type { Podcast } from "@/lib/getPodcast"

interface PodcastCardProps {
  podcast: Podcast
  rank?: number
  priority?: boolean
  featured?: boolean
}

function RankBadge({ rank }: { rank: number }) {
  return (
    <span
      className="
        inline-flex items-center justify-center
        w-6 h-6 rounded-full text-center shrink-0 text-[11px] font-bold
      "
      style={{
        fontFamily: "var(--hm-font-display)",
        background: "var(--hm-accent)",
        color: "var(--hm-on-accent)",
        fontVariantNumeric: "tabular-nums",
      }}
      aria-label={`Rang ${rank}`}
    >
      {rank}
    </span>
  )
}

export function PodcastCard({ podcast, rank, priority = false, featured = false }: PodcastCardProps) {
  const artwork = podcast.artworkUrl600 ?? podcast.artworkUrl100

  if (featured) {
    return (
      <Link
        href={`/podcast/${podcast.collectionId}`}
        className="
          group block rounded-2xl overflow-hidden
          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--hm-focus)]
          active:opacity-90
        "
        style={{ WebkitTapHighlightColor: "transparent" }}
      >
        <article className="relative aspect-square w-full overflow-hidden rounded-2xl">
          <Image
            src={artwork}
            alt={podcast.collectionName}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 960px) 50vw, 40vw"
            className="object-cover transition-transform"
            style={{
              transitionDuration: "var(--hm-dur-long)",
              transitionTimingFunction: "var(--hm-ease-out)",
            }}
            priority={priority}
          />
          {/* Scrim for text legibility */}
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(to top, var(--hm-scrim) 0%, transparent 55%)`,
            }}
            aria-hidden="true"
          />
          {/* Bottom info */}
          <div className="absolute bottom-0 left-0 right-0 p-4">
            <div className="flex items-end justify-between gap-3">
              <div className="min-w-0">
                {podcast.primaryGenreName && (
                  <p
                    className="mb-1 text-[10px] uppercase tracking-widest font-medium"
                    style={{ color: "var(--hm-accent)" }}
                  >
                    {podcast.primaryGenreName}
                  </p>
                )}
                <h3
                  className="text-base font-semibold leading-snug line-clamp-2"
                  style={{
                    color: "var(--hm-on-dark)",
                    overflowWrap: "anywhere",
                    minWidth: 0,
                  }}
                >
                  {podcast.collectionName}
                </h3>
                <p
                  className="mt-0.5 text-sm line-clamp-1"
                  style={{ color: "var(--hm-on-dark-muted)" }}
                >
                  {podcast.artistName}
                </p>
              </div>
              {rank !== undefined && <RankBadge rank={rank} />}
            </div>
          </div>
        </article>
      </Link>
    )
  }

  return (
    <Link
      href={`/podcast/${podcast.collectionId}`}
      className="hm-card-link flex flex-col gap-2 rounded-xl p-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--hm-focus)] active:opacity-80"
      style={{ WebkitTapHighlightColor: "transparent" }}
    >
      {/* Card lift — fine pointer only, via .hm-card-inner class in globals.css */}
      <article
        className="hm-card-inner relative aspect-square w-full overflow-hidden rounded-xl"
        style={{
          background: "var(--hm-card-bg)",
          border: "1px solid var(--hm-card-border)",
          transition: `transform var(--hm-dur-short) var(--hm-ease-out),
                       box-shadow var(--hm-dur-short) var(--hm-ease-out)`,
        }}
      >
        <Image
          src={artwork}
          alt={podcast.collectionName}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 960px) 33vw, 20vw"
          className="object-cover"
          priority={priority}
        />
        {/* Accent border reveal on hover */}
        <div
          className="hm-card-accent-ring absolute inset-0 rounded-xl opacity-0 pointer-events-none"
          style={{
            boxShadow: "inset 0 0 0 1px var(--hm-accent-dim)",
            transition: `opacity var(--hm-dur-short) var(--hm-ease-out)`,
          }}
          aria-hidden="true"
        />
        {rank !== undefined && (
          <div className="absolute bottom-2 right-2 pointer-events-none">
            <RankBadge rank={rank} />
          </div>
        )}
      </article>

      <div className="px-1">
        {podcast.primaryGenreName && (
          <p
            className="mb-0.5 text-[9px] uppercase tracking-widest line-clamp-1 font-medium"
            style={{ color: "var(--hm-accent)" }}
          >
            {podcast.primaryGenreName}
          </p>
        )}
        <p
          className="text-sm leading-snug line-clamp-2 font-medium"
          style={{ color: "var(--hm-ink)" }}
        >
          {podcast.collectionName}
        </p>
        <p
          className="mt-0.5 text-xs line-clamp-1"
          style={{ color: "var(--hm-ink-muted)" }}
        >
          {podcast.artistName}
        </p>
      </div>
    </Link>
  )
}

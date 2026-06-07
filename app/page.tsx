import { cookies } from "next/headers"
import { fetchTrending, type Podcast } from "@/lib/getPodcast"
import { SearchBar } from "@/components/SearchBar"
import { PodcastGrid } from "@/components/PodcastGrid"
import { CountrySelector } from "@/components/CountrySelector"
import { TrendingError } from "@/components/TrendingError"

interface Props {
  searchParams: Promise<{ country?: string }>
}

const GENRE_PILLS = [
  "Technologie", "Actualités", "Crime Vrai", "Comédie",
  "Éducation", "Société", "Business", "Science", "Arts", "Santé",
]

export default async function Home({ searchParams }: Props) {
  const [params, cookieStore] = await Promise.all([searchParams, cookies()])
  const storedCountry = cookieStore.get("castify-country")?.value
  const country = params.country ?? storedCountry ?? "FR"

  let podcasts: Podcast[] = []
  let hasError = false
  try {
    podcasts = await fetchTrending(20, country)
  } catch {
    hasError = true
  }

  return (
    <div
      className="flex flex-col"
      style={{
        /* page-reveal: stagger by --i, Bloom 0.9× timing */
        animationFillMode: "both",
      }}
    >
      {/* ── Atmospheric top ─────────────────────────────────────────────────── */}
      <section
        className="flex flex-col gap-5 pb-10"
        style={{ "--i": 0 } as React.CSSProperties}
      >
        {/* Tagline — Redaction 35 Italic (1 slot) */}
        <p
          className="text-lg leading-snug max-w-sm hm-reveal"
          style={{
            fontFamily: "var(--hm-font-accent)",
            fontStyle: "italic",
            color: "var(--hm-ink-muted)",
            "--i": 0,
          } as React.CSSProperties}
          aria-hidden="true"
        >
          Ce que le monde écoute.
        </p>

        {/* Headline */}
        <h1
          className="font-semibold leading-none tracking-tight hm-reveal"
          style={{
            fontFamily: "var(--hm-font-display)",
            fontSize: "var(--hm-text-display)",
            color: "var(--hm-ink)",
            letterSpacing: "-0.03em",
            overflowWrap: "anywhere",
            minWidth: 0,
            "--i": 1,
          } as React.CSSProperties}
        >
          Les sons du moment
        </h1>

        {/* Search */}
        <div
          className="hm-reveal"
          style={{ "--i": 2 } as React.CSSProperties}
        >
          <SearchBar />
        </div>
      </section>

      {/* ── Trending — Ecosystem Index rail ─────────────────────────────────── */}
      <section
        className="flex flex-col gap-4 hm-reveal"
        style={{ "--i": 3 } as React.CSSProperties}
      >
        {/* Rail head */}
        <div className="flex items-center justify-between gap-4">
          <h2
            className="text-sm font-semibold uppercase tracking-widest"
            style={{
              fontFamily: "var(--hm-font-outlier)",
              color: "var(--hm-ink-muted)",
            }}
          >
            Tendances
          </h2>
          <CountrySelector country={country} />
        </div>

        {/* Genre pill-scroll */}
        <div
          className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4"
          style={{ scrollbarWidth: "none" }}
          role="list"
          aria-label="Genres"
        >
          {GENRE_PILLS.map((genre) => (
            <a
              key={genre}
              href={`/search?q=${encodeURIComponent(genre)}&country=${country}`}
              role="listitem"
              className="
                shrink-0 rounded-full px-3 py-1 text-xs font-medium
                whitespace-nowrap
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--hm-focus)]
                transition-colors
              "
              style={{
                background: "var(--hm-paper-2)",
                border: "1px solid var(--hm-rule)",
                color: "var(--hm-ink-2)",
                transitionDuration: "var(--hm-dur-micro)",
              }}
            >
              {genre}
            </a>
          ))}
        </div>

        {/* Grid */}
        {hasError ? (
          <TrendingError />
        ) : (
          <PodcastGrid podcasts={podcasts} showRanks layout="ecosystem" />
        )}
      </section>

      {/* ── Statement footer ─────────────────────────────────────────────────── */}
      <footer
        className="mt-20 pt-6 hm-reveal"
        style={{
          borderTop: "1px solid var(--hm-rule)",
          "--i": 4,
        } as React.CSSProperties}
      >
        {/* Ft5 Statement — sentence width ~38ch */}
        <p
          className="font-semibold leading-tight max-w-[38ch] mb-6"
          style={{
            fontFamily: "var(--hm-font-display)",
            fontSize: "var(--hm-text-lg)",
            color: "var(--hm-ink)",
            letterSpacing: "-0.02em",
          }}
        >
          L&apos;audio qui mérite votre attention.
        </p>

        <div className="flex items-center justify-between flex-wrap gap-3">
          {/* Wordmark — Berkeley Mono outlier slot 2 */}
          <span
            className="text-sm font-semibold tracking-tight"
            style={{
              fontFamily: "var(--hm-font-outlier)",
              color: "var(--hm-ink-muted)",
            }}
          >
            Castify
          </span>

          <p
            className="text-xs"
            style={{ color: "var(--hm-ink-muted)" }}
          >
            © {new Date().getFullYear()} Castify — Tous droits réservés
          </p>
        </div>
      </footer>
    </div>
  )
}

import { searchPodcasts, searchEpisodes, episodeToPodcast } from "@/lib/getPodcast"
import { SearchBar } from "@/components/SearchBar"
import { PodcastGrid } from "@/components/PodcastGrid"
import { EpisodeList } from "@/components/EpisodeList"
import { Separator } from "@/components/ui/separator"

interface Props {
  searchParams: Promise<{ q?: string; country?: string }>
}

export default async function SearchPage({ searchParams }: Props) {
  const { q, country = "FR" } = await searchParams

  if (!q) {
    return (
      <div className="flex flex-col gap-6">
        <SearchBar />
        <p className="text-center text-muted-foreground">
          Entrez un terme de recherche
        </p>
      </div>
    )
  }

  const [podcasts, episodes] = await Promise.all([
    searchPodcasts(q, country).catch(() => []),
    searchEpisodes(q, country).catch(() => []),
  ])

  const episodeItems = episodes.flatMap((ep) => {
    try {
      return [{ episode: ep, podcast: episodeToPodcast(ep) }]
    } catch {
      return []
    }
  })

  const hasResults = podcasts.length > 0 || episodeItems.length > 0

  return (
    <div className="flex flex-col gap-8">
      <SearchBar />

      {!hasResults && (
        <p className="text-center text-muted-foreground">
          Aucun résultat pour « {q} »
        </p>
      )}

      {podcasts.length > 0 && (
        <section>
          <h2 className="mb-4 text-lg font-semibold">
            Podcasts ({podcasts.length})
          </h2>
          <PodcastGrid podcasts={podcasts} />
        </section>
      )}

      {podcasts.length > 0 && episodeItems.length > 0 && <Separator />}

      {episodeItems.length > 0 && (
        <section>
          <h2 className="mb-4 text-lg font-semibold">
            Épisodes ({episodeItems.length})
          </h2>
          <EpisodeList items={episodeItems} />
        </section>
      )}
    </div>
  )
}

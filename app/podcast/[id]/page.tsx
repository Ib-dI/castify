import { notFound } from "next/navigation"
import { fetchPodcastWithEpisodes } from "@/lib/getPodcast"
import { SearchBar } from "@/components/SearchBar"
import { EpisodeList } from "@/components/EpisodeList"
import { PodcastHeader } from "@/components/PodcastHeader"

interface Props {
  params: Promise<{ id: string }>
}

export default async function PodcastPage({ params }: Props) {
  const { id } = await params
  const podcastId = Number(id)

  if (isNaN(podcastId)) notFound()

  let data: Awaited<ReturnType<typeof fetchPodcastWithEpisodes>>
  try {
    data = await fetchPodcastWithEpisodes(podcastId)
  } catch {
    notFound()
  }

  const { podcast, episodes } = data
  const items = episodes.map((ep) => ({ episode: ep, podcast }))

  return (
    <div className="flex flex-col gap-6">
      <SearchBar />
      <PodcastHeader podcast={podcast} />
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
  )
}

import { notFound } from "next/navigation"
import Image from "next/image"
import { fetchPodcastWithEpisodes } from "@/lib/getPodcast"
import { SearchBar } from "@/components/SearchBar"
import { EpisodeList } from "@/components/EpisodeList"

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

      {/* Header podcast */}
      <div className="flex items-start gap-4">
        {podcast.artworkUrl600 && (
          <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl shadow">
            <Image
              src={podcast.artworkUrl600}
              alt={podcast.collectionName}
              fill
              sizes="96px"
              className="object-cover"
            />
          </div>
        )}
        <div className="min-w-0">
          <h1 className="text-xl font-bold leading-tight">{podcast.collectionName}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{podcast.artistName}</p>
          {podcast.primaryGenreName && (
            <span className="mt-2 inline-block rounded-full bg-muted px-2.5 py-0.5 text-xs">
              {podcast.primaryGenreName}
            </span>
          )}
        </div>
      </div>

      {/* Liste des épisodes */}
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

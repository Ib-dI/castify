import { notFound } from "next/navigation"
import { fetchPodcastWithEpisodes } from "@/lib/getPodcast"
import { PodcastPageClient } from "@/components/PodcastPageClient"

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

  return <PodcastPageClient podcast={podcast} items={items} />
}

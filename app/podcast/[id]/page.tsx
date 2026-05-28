import { notFound } from "next/navigation"
import { fetchPodcastWithEpisodes, fetchRssDescription } from "@/lib/getPodcast"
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

  // Fetch RSS description in parallel — non-blocking, fails silently
  const description = podcast.feedUrl
    ? await fetchRssDescription(podcast.feedUrl)
    : null

  const podcastWithDesc = description ? { ...podcast, description } : podcast
  const items = episodes.map((ep) => ({ episode: ep, podcast: podcastWithDesc }))

  return <PodcastPageClient podcast={podcastWithDesc} items={items} />
}

import { fetchTrending, type Podcast } from "@/lib/getPodcast"
import { SearchBar } from "@/components/SearchBar"
import { PodcastGrid } from "@/components/PodcastGrid"

export default async function Home() {
  const podcasts = await fetchTrending(20).catch((): Podcast[] => [])

  return (
    <div className="flex flex-col gap-6">
      <SearchBar />
      <section>
        <h2 className="mb-4 text-lg font-semibold">Tendances</h2>
        <PodcastGrid podcasts={podcasts} />
      </section>
    </div>
  )
}

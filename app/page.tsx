import { fetchTrending, type Podcast } from "@/lib/getPodcast"
import { SearchBar } from "@/components/SearchBar"
import { PodcastGrid } from "@/components/PodcastGrid"
import { CountrySelector } from "@/components/CountrySelector"

interface Props {
  searchParams: Promise<{ country?: string }>
}

export default async function Home({ searchParams }: Props) {
  const { country = "FR" } = await searchParams
  const podcasts = await fetchTrending(20, country).catch((): Podcast[] => [])

  return (
    <div className="flex flex-col gap-6">
      <SearchBar />
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Tendances</h2>
          <CountrySelector country={country} />
        </div>
        <PodcastGrid podcasts={podcasts} />
      </section>
    </div>
  )
}

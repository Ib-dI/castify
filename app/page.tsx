import { cookies } from "next/headers"
import { fetchTrending, type Podcast } from "@/lib/getPodcast"
import { SearchBar } from "@/components/SearchBar"
import { PodcastGrid } from "@/components/PodcastGrid"
import { CountrySelector } from "@/components/CountrySelector"
import { TrendingError } from "@/components/TrendingError"

interface Props {
  searchParams: Promise<{ country?: string }>
}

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
    <div className="flex flex-col gap-6">
      <SearchBar />
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Tendances</h2>
          <CountrySelector country={country} />
        </div>
        {hasError ? <TrendingError /> : <PodcastGrid podcasts={podcasts} showRanks />}
      </section>
    </div>
  )
}

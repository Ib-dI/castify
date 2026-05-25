export interface Podcast {
  collectionId: number
  collectionName: string
  artistName: string
  artworkUrl600?: string
  artworkUrl100: string
  primaryGenreName?: string
  feedUrl?: string
  trackCount?: number
  genres?: string[]
  releaseDate?: string
  contentAdvisoryRating?: string
  description?: string
}

export interface Episode {
  trackId: number
  trackName: string
  episodeUrl: string
  releaseDate: string
  trackTimeMillis?: number
  artworkUrl160?: string
  artworkUrl100?: string
  shortDescription?: string
  description?: string
  collectionId?: number
  collectionName?: string
  artistName?: string
}

type RssEntry = {
  'im:name': { label: string }
  'im:artist': { label: string }
  'im:image': Array<{ label: string }>
  id: { label: string; attributes: { 'im:id': string } }
  category?: { attributes: { label: string } }
}

export async function fetchTrending(limit: number = 20, country: string = "FR"): Promise<Podcast[]> {
  const res = await fetch(
    `https://itunes.apple.com/${country.toLowerCase()}/rss/toppodcasts/limit=${limit}/json`,
    { next: { revalidate: 3600 } }
  )
  if (!res.ok) throw new Error('fetchTrending failed')

  const data = (await res.json()) as { feed: { entry: RssEntry[] } }

  return data.feed.entry.map((e) => {
    const raw = e['im:image'].at(-1)?.label ?? e['im:image'][0].label
    // L'URL RSS encode la taille (ex: …170x170bb.jpg) — on l'élève à 600 px.
    const artworkUrl600 = raw.replace(/\d+x\d+bb/, '600x600bb')
    return {
      collectionId: Number(e.id.attributes['im:id']),
      collectionName: e['im:name'].label,
      artistName: e['im:artist'].label,
      artworkUrl100: raw,
      artworkUrl600,
      primaryGenreName: e.category?.attributes.label,
    }
  })
}

export async function searchPodcasts(term: string, country: string): Promise<Podcast[]> {
  const url = new URL('https://itunes.apple.com/search')
  url.searchParams.set('term', term)
  url.searchParams.set('media', 'podcast')
  url.searchParams.set('country', country)
  url.searchParams.set('limit', '20')

  const res = await fetch(url.toString(), { next: { revalidate: 60 } })
  if (!res.ok) throw new Error('searchPodcasts failed')
  const { results } = (await res.json()) as { results: Podcast[] }
  return results
}

export async function searchEpisodes(term: string, country: string): Promise<Episode[]> {
  const url = new URL('https://itunes.apple.com/search')
  url.searchParams.set('term', term)
  url.searchParams.set('media', 'podcast')
  url.searchParams.set('entity', 'podcastEpisode')
  url.searchParams.set('country', country)
  url.searchParams.set('limit', '20')

  const res = await fetch(url.toString(), { next: { revalidate: 60 } })
  if (!res.ok) throw new Error('searchEpisodes failed')
  const { results } = (await res.json()) as { results: Episode[] }
  return results
}

export function episodeToPodcast(episode: Episode): Podcast {
  if (!episode.collectionId || !episode.collectionName || !episode.artistName) {
    throw new Error('Episode missing required collection fields')
  }
  return {
    collectionId: episode.collectionId,
    collectionName: episode.collectionName,
    artistName: episode.artistName,
    artworkUrl100: episode.artworkUrl100 ?? '',
  }
}

export async function fetchRssDescription(feedUrl: string): Promise<string | null> {
  try {
    const res = await fetch(feedUrl, {
      next: { revalidate: 86400 },
      headers: { Accept: "application/rss+xml, application/xml, text/xml" },
    })
    if (!res.ok) return null
    const xml = await res.text()

    // Work only on the channel header — stop before the first episode
    const channel = xml.split(/<item[\s>]/)[0]

    const extractTag = (tag: string) => {
      const match = channel.match(
        new RegExp(`<${tag}[^>]*>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?<\\/${tag}>`)
      )
      if (!match) return null
      // Strip HTML tags and decode basic entities
      return match[1]
        .replace(/<[^>]+>/g, "")
        .replace(/&amp;/g, "&")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .trim()
    }

    return extractTag("itunes:summary") ?? extractTag("description")
  } catch {
    return null
  }
}

export async function fetchPodcastWithEpisodes(
  id: number
): Promise<{ podcast: Podcast; episodes: Episode[] }> {
  const res = await fetch(
    `https://itunes.apple.com/lookup?id=${id}&media=podcast&entity=podcastEpisode&limit=100`,
    { next: { revalidate: 3600 } }
  )
  if (!res.ok) throw new Error('fetchPodcastWithEpisodes failed')

  const { results } = (await res.json()) as {
    results: Array<Podcast & Episode & { wrapperType?: string; kind?: string }>
  }

  const podcastResult = results.find((r) => r.kind === 'podcast')
  if (!podcastResult) throw new Error(`Podcast ${id} introuvable`)
  const episodes = results.filter((r) => r.kind === 'podcast-episode') as Episode[]

  return { podcast: podcastResult as Podcast, episodes }
}

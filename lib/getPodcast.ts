export interface Podcast {
  collectionId: number
  collectionName: string
  artistName: string
  artworkUrl600?: string
  artworkUrl100: string
  primaryGenreName?: string
  feedUrl?: string
  trackCount?: number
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

export async function fetchTrending(limit: number = 20): Promise<Podcast[]> {
  const res = await fetch(
    `https://itunes.apple.com/fr/rss/toppodcasts/limit=${limit}/json`,
    { next: { revalidate: 3600 } }
  )
  if (!res.ok) throw new Error('fetchTrending failed')

  const data = (await res.json()) as { feed: { entry: RssEntry[] } }

  return data.feed.entry.map((e) => ({
    collectionId: Number(e.id.attributes['im:id']),
    collectionName: e['im:name'].label,
    artistName: e['im:artist'].label,
    artworkUrl100: e['im:image'].at(-1)?.label ?? e['im:image'][0].label,
    primaryGenreName: e.category?.attributes.label,
  }))
}

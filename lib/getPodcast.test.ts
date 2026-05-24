import { vi, beforeEach, afterEach } from 'vitest'
import { fetchTrending, searchPodcasts, searchEpisodes, episodeToPodcast, Episode } from './getPodcast'

const mockRssResponse = {
  feed: {
    entry: [
      {
        'im:name': { label: 'The Daily' },
        'im:artist': { label: 'The New York Times' },
        'im:image': [
          { label: 'https://example.com/30.jpg' },
          { label: 'https://example.com/60.jpg' },
          { label: 'https://example.com/170.jpg' },
        ],
        id: { label: 'https://podcasts.apple.com/...', attributes: { 'im:id': '1200361736' } },
        category: { attributes: { label: 'News' } },
      },
    ],
  },
}

describe('fetchTrending', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('normalise le format RSS iTunes vers le type Podcast', async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => mockRssResponse,
    } as Response)

    const result = await fetchTrending(1)

    expect(result).toHaveLength(1)
    expect(result[0]).toEqual({
      collectionId: 1200361736,
      collectionName: 'The Daily',
      artistName: 'The New York Times',
      artworkUrl100: 'https://example.com/170.jpg',
      primaryGenreName: 'News',
    })
  })

  it('utilise la plus grande image disponible', async () => {
    const responseWithTwoImages = {
      feed: {
        entry: [
          {
            'im:name': { label: 'Test' },
            'im:artist': { label: 'Artist' },
            'im:image': [
              { label: 'https://example.com/30.jpg' },
              { label: 'https://example.com/60.jpg' },
            ],
            id: { label: 'https://...', attributes: { 'im:id': '42' } },
          },
        ],
      },
    }

    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => responseWithTwoImages,
    } as Response)

    const result = await fetchTrending(1)
    expect(result[0].artworkUrl100).toBe('https://example.com/60.jpg')
  })
})

describe('searchPodcasts', () => {
  beforeEach(() => { vi.stubGlobal('fetch', vi.fn()) })
  afterEach(() => { vi.unstubAllGlobals() })

  it('appelle iTunes Search avec media=podcast', async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ results: [] }),
    } as Response)

    await searchPodcasts('javascript', 'FR')

    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('media=podcast'),
      expect.any(Object)
    )
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('term=javascript'),
      expect.any(Object)
    )
  })
})

describe('searchEpisodes', () => {
  beforeEach(() => { vi.stubGlobal('fetch', vi.fn()) })
  afterEach(() => { vi.unstubAllGlobals() })

  it('appelle iTunes Search avec entity=podcastEpisode', async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ results: [] }),
    } as Response)

    await searchEpisodes('tech', 'US')

    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('entity=podcastEpisode'),
      expect.any(Object)
    )
  })
})

describe('episodeToPodcast', () => {
  it('construit un Podcast depuis les champs collection* d\'un épisode', () => {
    const episode: Episode = {
      trackId: 1,
      trackName: 'Ep 1',
      episodeUrl: 'https://example.com/ep.mp3',
      releaseDate: '2024-01-01T00:00:00Z',
      collectionId: 42,
      collectionName: 'Tech Talk',
      artistName: 'Jane Doe',
      artworkUrl100: 'https://example.com/art.jpg',
    }

    const podcast = episodeToPodcast(episode)

    expect(podcast).toEqual({
      collectionId: 42,
      collectionName: 'Tech Talk',
      artistName: 'Jane Doe',
      artworkUrl100: 'https://example.com/art.jpg',
    })
  })

  it('lance une erreur si les champs collection sont absents', () => {
    const episode: Episode = {
      trackId: 1,
      trackName: 'Ep 1',
      episodeUrl: 'https://example.com/ep.mp3',
      releaseDate: '2024-01-01T00:00:00Z',
    }

    expect(() => episodeToPodcast(episode)).toThrow()
  })
})

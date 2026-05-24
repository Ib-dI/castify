import { vi, beforeEach, afterEach } from 'vitest'
import { fetchTrending } from './getPodcast'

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

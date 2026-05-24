# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
pnpm dev        # Start dev server at http://localhost:3000 (webpack polling for HMR on Windows)
pnpm build      # Production build
pnpm start      # Start production server
pnpm lint       # Run ESLint
pnpm test       # Run Vitest (data layer tests only)
pnpm test:watch # Run Vitest in watch mode
```

## Architecture

**Next.js 16 App Router** — React 19, TypeScript, Tailwind CSS v4, shadcn/ui. Podcast listening platform powered by the iTunes API.

Server Components handle all data fetching (no CORS). Client Components handle interactivity (SearchBar, EpisodeRow, AudioPlayer). Player state lives in a React Context (`PlayerProvider`) mounted in the root layout.

### Directory layout

```
app/
  layout.tsx          # Root layout — PlayerProvider + AudioPlayer + Header, pb-24
  page.tsx            # Discover : fetchTrending(20) + SearchBar + PodcastGrid
  search/
    page.tsx          # Résultats : searchPodcasts + searchEpisodes, 2 sections
  podcast/
    [id]/
      page.tsx        # fetchPodcastWithEpisodes(id), header + EpisodeList
  globals.css         # Tailwind v4 entry, shadcn CSS vars

components/
  PlayerProvider.tsx  # Context React : episode, podcast, isPlaying, play(), pause()
  AudioPlayer.tsx     # Barre fixe bottom, lit PlayerContext, <audio key={trackId}>
  SearchBar.tsx       # Client, useSearchParams() init, navigue vers /search?q=
  PodcastCard.tsx     # Server, artwork + titre, Link vers /podcast/[id]
  PodcastGrid.tsx     # Server, grille 2→5 cols de PodcastCard
  EpisodeRow.tsx      # Client, bouton play/pause, appelle play(episode, podcast)
  EpisodeList.tsx     # Server, items: {episode, podcast}[], rend EpisodeRow
  Header.tsx          # Logo + Login/Register (inchangé)
  ui/                 # Composants shadcn/ui

lib/
  getPodcast.ts       # Types Podcast/Episode + 5 fonctions API iTunes
  getPodcast.test.ts  # Tests Vitest (7 tests)
  utils.ts            # cn() + formatDuration()
```

### Key design decisions

- **shadcn/ui** with style `radix-nova`, base color `neutral`. Add components with `pnpm dlx shadcn@latest add <component>`. Config in `components.json`.
- **Tailwind v4** — CSS-first config in `app/globals.css`. No `tailwind.config.js`.
- **`@/*` path alias** resolves to the project root. All imports use `@/components/…`, `@/lib/…`.
- **`pnpm dev` uses `--webpack`** flag + polling config (`poll: 1000`) for HMR on Windows.
- The app is French-language (`lang="fr"`, UI strings in French).

### iTunes API endpoints

- Top podcasts FR : `https://itunes.apple.com/fr/rss/toppodcasts/limit=N/json` (RSS format, normalized to `Podcast` in `fetchTrending`)
- Search : `https://itunes.apple.com/search?term=…&media=podcast&entity=podcastEpisode`
- Podcast + episodes : `https://itunes.apple.com/lookup?id=N&entity=podcastEpisode` (1 call → podcast + episodes)

### Player audio

`PlayerProvider` (Client, root layout) manages global state. `EpisodeRow` calls `play(episode, podcast)`. `AudioPlayer` uses `<audio key={episode.trackId}>` to force remount and `autoPlay` on episode change.

### Direct play from search results

`episodeToPodcast(episode)` builds a minimal `Podcast` from `collection*` fields on episodes returned by the Search API — enables direct listening without navigating to the podcast page.

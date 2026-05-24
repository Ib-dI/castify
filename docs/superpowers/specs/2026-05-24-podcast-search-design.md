# Castify — Podcast Search & Listening Design

**Date:** 2026-05-24  
**Status:** Approved + grillé

---

## Objectif

Connecter Castify à l'API iTunes pour permettre la découverte et l'écoute de podcasts. L'utilisateur arrive sur une page de découverte avec les podcasts tendance, peut rechercher des podcasts ou des épisodes via une barre de recherche unique, naviguer vers la page d'un podcast pour voir ses épisodes, et écouter via un lecteur audio persistant.

---

## Pages & Routing

```
app/
  layout.tsx            — PlayerProvider + AudioPlayer (player persiste entre pages)
  page.tsx              — Discover : top podcasts FR + SearchBar
  search/
    page.tsx            — Résultats : section Podcasts + section Épisodes
  podcast/
    [id]/
      page.tsx          — Détail podcast : header + liste d'épisodes
```

- `[id]` = `collectionId` iTunes (number)
- La recherche navigue vers `/search?q=terme&country=FR` (URL partageable)
- `layout.tsx` enveloppe toutes les pages dans `PlayerProvider` et monte `AudioPlayer` une seule fois
- Les 3 pages sont des **Server Components** — les fetches sont côté serveur, pas de CORS
- `<main>` a un `pb-24` permanent pour ne jamais être masqué par le player (décision consciente, voir ADR-001)

---

## Composants

| Composant | Type | Rôle |
|---|---|---|
| `SearchBar` | Client | Input + sélecteur pays, lit `useSearchParams()` pour s'initialiser, redirige vers `/search?q=&country=` |
| `PodcastCard` | Server | Artwork + titre + artiste, lien vers `/podcast/[id]` |
| `PodcastGrid` | Server | Grille responsive de `PodcastCard` |
| `EpisodeRow` | Client | `{ episode, podcast }` — bouton play, appelle `play(episode, podcast)` du Context |
| `EpisodeList` | Server | Passe `podcast` en prop à chaque `EpisodeRow` |
| `AudioPlayer` | Client | Barre fixe bottom, lit le `PlayerContext` |
| `PlayerProvider` | Client | Context React avec état player global |

---

## Couche données — `lib/getPodcast.ts`

Cinq fonctions :

```typescript
fetchTrending(limit: number): Promise<Podcast[]>
// hardcode country=FR, normalise le format RSS iTunes → type Podcast commun (voir ADR-001)

searchPodcasts(term: string, country: string): Promise<Podcast[]>
searchEpisodes(term: string, country: string): Promise<Episode[]>

fetchPodcastWithEpisodes(id: number): Promise<{ podcast: Podcast; episodes: Episode[] }>
// Un seul appel lookup iTunes, premier résultat = podcast, reste = épisodes

episodeToPodcast(episode: Episode & CollectionFields): Podcast
// Construit un Podcast minimal depuis les champs collection* d'un épisode (utilisé par /search)
```

**Endpoints iTunes :**
- Top podcasts : `https://itunes.apple.com/fr/rss/toppodcasts/limit={n}/json`
- Recherche podcasts : `https://itunes.apple.com/search?term=…&media=podcast&country=…&limit=20`
- Recherche épisodes : `https://itunes.apple.com/search?term=…&media=podcast&entity=podcastEpisode&country=…&limit=20`
- Podcast + épisodes : `https://itunes.apple.com/lookup?id=…&media=podcast&entity=podcastEpisode&limit=20`

**Types exportés :**

```typescript
interface Podcast {
  collectionId: number
  collectionName: string
  artistName: string
  artworkUrl600?: string
  artworkUrl100: string
  primaryGenreName?: string
  feedUrl?: string
  trackCount?: number
}

interface Episode {
  trackId: number
  trackName: string
  episodeUrl: string
  releaseDate: string
  trackTimeMillis?: number
  artworkUrl160?: string
  artworkUrl100?: string
  shortDescription?: string
  description?: string
  // Champs collection* présents dans les résultats de recherche d'épisodes :
  collectionId?: number
  collectionName?: string
  artistName?: string
}
```

---

## Player Audio

**`PlayerContext`** expose :
```typescript
{ episode: Episode | null, podcast: Podcast | null, isPlaying: boolean }
play(episode: Episode, podcast: Podcast): void
pause(): void
```

**`AudioPlayer`** (barre fixe bottom) :
- Artwork miniature + titre épisode + nom podcast (colonne gauche)
- `<audio controls>` natif avec `key={episode.trackId}` pour forcer le remount au changement d'épisode
- `onPlay` / `onPause` / `onEnded` synchronisent `isPlaying` dans le Context

**`EpisodeRow`** reçoit `{ episode, podcast }` en props et appelle `play(episode, podcast)` depuis le Context. Ne sait pas si le `podcast` vient d'un fetch réel ou de `episodeToPodcast()`.

---

## Design visuel

Inspiré de Pocket Casts, composants shadcn/ui + Tailwind CSS v4.

- **Page d'accueil** : `SearchBar` en haut, section "Tendances" avec `PodcastGrid` (grille 2→3→5 cols)
- **`/search`** : `SearchBar` initialisée depuis `useSearchParams()`, résultats en deux sections séparées par `<Separator>` — "Podcasts (N)" puis "Épisodes (N)" ; section omise si vide
- **`/podcast/[id]`** : `SearchBar` en haut, header avec grande artwork (96×96), titre, artiste, genre badge ; `EpisodeList` numérotée avec durée et date en français
- **`PodcastCard`** : artwork carrée arrondie, titre 2 lignes max, artiste en `text-muted-foreground`
- **`EpisodeRow`** : numéro (remplacé par bouton play au hover desktop), titre, date `toLocaleDateString('fr-FR')`, durée (`Xh YYmin` ou `Xmin`)
- **Épisode actif** : `text-primary` sur le titre, bouton play `bg-primary text-primary-foreground`

---

## Configuration

`next.config.ts` :
```typescript
images: {
  remotePatterns: [{ protocol: "https", hostname: "*.mzstatic.com" }],
}
```

`Header.tsx` reste inchangé. `SearchBar` est placée en haut du contenu principal de chaque page, pas dans le header.

`Form.tsx` et son export `FieldDemo` sont supprimés — remplacés par `SearchBar` + les nouvelles pages.

---

## Ce qui est hors scope (V1)

- Authentification / favoris
- Historique d'écoute
- Dark mode (tokens déjà en place)
- Pagination des résultats
- Pays configurable sur la page d'accueil (tendances hardcodées en FR)

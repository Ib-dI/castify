# Castify — Context

Plateforme d'écoute de podcasts propulsée par l'API iTunes.

---

## Termes du domaine

### Podcast
Un show audio identifié par son `collectionId` iTunes. Possède un nom, un artiste, une artwork, et une liste d'épisodes.

### Épisode
Un fichier audio individuel appartenant à un Podcast. Identifié par `trackId`. Possède une URL audio (`episodeUrl`), une date de publication, et une durée optionnelle (`trackTimeMillis` en ms).

### Tendances
Les podcasts les plus populaires selon l'iTunes RSS Top Charts. Distincts des résultats de recherche : ils viennent d'un endpoint RSS avec un format différent, normalisé vers le type `Podcast` par `fetchTrending`.

### Recherche
Une requête utilisateur qui retourne simultanément des Podcasts et des Épisodes via l'API iTunes Search. La recherche se fait via une seule barre de recherche, les résultats sont affichés en deux sections séparées.

### Player
Le lecteur audio persistant affiché en barre fixe en bas de l'écran. Persiste entre toutes les pages via un Context React (`PlayerContext`). Joue un Épisode à la fois, avec son Podcast associé pour l'affichage.

### Écoute directe
La capacité de jouer un Épisode directement depuis les résultats de recherche, sans naviguer vers la page du Podcast. Rendu possible par la construction d'un `Podcast` minimal depuis les champs `collection*` de l'Épisode via `episodeToPodcast()`.

# ADR-001 — Normalisation du flux RSS iTunes dans `fetchTrending`

**Date :** 2026-05-24  
**Statut :** Accepté

## Contexte

L'API iTunes expose les podcasts populaires via un flux RSS JSON (`/rss/toppodcasts/`) dont le format est radicalement différent de l'API Search :

- RSS : `entry["im:name"].label`, `entry["im:image"][2].label`, `entry["id"].attributes["im:id"]`
- Search : `collectionName`, `artworkUrl100`, `collectionId`

`PodcastCard` et `PodcastGrid` consomment des objets `Podcast`. Sans normalisation, ils devraient gérer deux formats selon la source des données.

## Décision

`fetchTrending` normalise internalement le format RSS vers le type `Podcast` commun. Le mapping est encapsulé dans la fonction ; aucun consommateur ne connaît le format RSS iTunes.

## Conséquences

- `PodcastCard` et `PodcastGrid` sont réutilisables sans condition sur la source
- Un nouveau endpoint (podcasts par genre, recommandations) n'exige qu'une nouvelle fonction de fetch
- Le mapping RSS → Podcast est localisé dans `fetchTrending` : si iTunes change son format RSS, un seul endroit à modifier

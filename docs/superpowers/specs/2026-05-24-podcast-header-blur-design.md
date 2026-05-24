# Podcast Header Blur — Design Spec

## Goal

Refaire le `PodcastHeader` avec un fond flouté style Pocket Casts (Android 12+) : la pochette agrandie et floutée sert de background, le texte s'adapte dynamiquement à la luminosité. Monter l'alpha du gradient de l'`AudioPlayer` à 0.7.

---

## Surfaces concernées

| Composant | Changement |
|-----------|------------|
| `components/PodcastHeader.tsx` | Refonte structurelle : fond flouté + overlay + texte adaptatif |
| `components/AudioPlayer.tsx` | Alpha `GRADIENT_ALPHA` : `0.45` → `0.7` |

---

## PodcastHeader — Structure en couches

```
<div class="relative overflow-hidden rounded-xl">          ← wrapper
  <img src={artworkSrc} class="absolute inset-0 w-full h-full
       object-cover scale-125 blur-[40px]" aria-hidden>    ← fond flouté
  <div class="absolute inset-0 bg-black/40 ou bg-black/20"> ← overlay contraste
  <div class="relative flex items-start gap-4 p-4">         ← contenu
    <Image 96×96 />                                         ← artwork net
    <div>titre / artiste / genre</div>
  </div>
</div>
```

### Détail des couches

**Fond flouté**
- Balise `<img>` native (pas `next/image`) pour contourner les contraintes de positionnement de `fill`
- `position: absolute`, `inset: 0`, `width: 100%`, `height: 100%`, `object-fit: cover`
- `scale-125` (Tailwind) pour éviter les bords blancs dus au blur
- `blur-[40px]` (Tailwind arbitrary value)
- `aria-hidden="true"` — décoratif, absent du tree d'accessibilité
- `crossOrigin="anonymous"` — requis pour `fast-average-color`
- L'`onLoad` de cette image déclenche l'extraction de couleur

**Overlay de contraste**
- `position: absolute`, `inset: 0`
- Opacité adaptée selon `isDark` retourné par `fast-average-color` :
  - `isDark === true` (fond sombre) → `rgba(0, 0, 0, 0.20)` — overlay léger
  - `isDark === false` (fond clair) → `rgba(0, 0, 0, 0.45)` — overlay plus dense pour garantir la lisibilité du texte blanc

**Texte adaptatif**
- `isDark` détermine la classe de texte appliquée au wrapper du contenu :
  - `isDark === true` → `text-white` (texte blanc sur fond sombre)
  - `isDark === false` → `text-white` (texte blanc sur overlay sombre)
- Note : puisque l'overlay est toujours sombre (`rgba(0,0,0,x)`), le texte est **toujours blanc**. Pas de logique dark/light sur le texte — l'overlay garantit le contraste.

**Fondu bas du header**
- Un `div` supplémentaire `absolute bottom-0 left-0 right-0 h-8` avec `bg-gradient-to-b from-transparent to-background` pour fondre le header dans le fond de la page.

**Artwork net (96×96)**
- `next/image` avec `fill` dans son conteneur `relative h-24 w-24`
- `crossOrigin="anonymous"` — mais l'extraction se fait sur l'img floutée, pas celle-ci
- `onLoad` : **non utilisé ici**, l'extraction est déclenchée par l'img floutée

### Extraction de couleur

- `fast-average-color` (module-level singleton) appelé via `onLoad` de l'img floutée
- Retourne `{ isDark, value: [r, g, b, a] }` — on utilise `isDark` uniquement
- Race condition avec images cachées : `wrapperRef.current.querySelector('img[aria-hidden]')?.complete` dans `useEffect([podcast.collectionId])`
- Même pattern `mountedRef` qu'actuellement

### État React

```ts
const [isDark, setIsDark] = useState<boolean | null>(null)
```

- `null` = extraction pas encore faite → pas d'overlay (fond transparent)
- `true` / `false` → overlay appliqué

---

## AudioPlayer — changement minimal

```ts
// Avant
const GRADIENT_ALPHA = 0.45

// Après
const GRADIENT_ALPHA = 0.7
```

Aucun autre changement.

---

## Ce qui ne change pas

- `AudioPlayer` : structure, gradient direction, tout le reste
- `app/podcast/[id]/page.tsx` : aucun changement (PodcastHeader reçoit toujours `podcast`)
- Tests Vitest : aucun impact (tests sur `lib/getPodcast.ts` uniquement)

---

## Décisions explicites

| Décision | Raison |
|----------|--------|
| `<img>` native pour le fond flouté (pas `next/image`) | `next/image` avec `fill` ajoute un wrapper `<span>` qui complique le positionnement absolu ; l'img native est déjà cross-origin safe via `/_next/image` n'est pas utilisé ici — on pointe l'URL iTunes directement avec `crossOrigin="anonymous"` |
| Overlay toujours sombre (`rgba(0,0,0,x)`) | Simplifie la logique texte : texte toujours blanc, contraste garanti |
| `isDark` non utilisé pour le texte | L'overlay noir rend le fond toujours sombre — `isDark` sert uniquement à doser l'opacité de l'overlay |
| Screen player plein écran : hors scope | Feature future indépendante ; l'`AudioPlayer` actuel sera remplacé |

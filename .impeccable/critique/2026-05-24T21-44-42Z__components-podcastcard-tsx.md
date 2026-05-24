---
timestamp: 2026-05-24T21-44-42Z
slug: components-podcastcard-tsx
---
## Design Health Score

| # | Heuristic | Score | Key Issue |
|---|-----------|-------|-----------|
| 1 | Visibility of System Status | 2 | Hover barely perceptible (~4L ΔL), no loading skeleton, no in-grid play state |
| 2 | Match System / Real World | 3 | "Tendances" sans rang rompt la convention des listes tendance |
| 3 | User Control and Freedom | 3 | Navigation propre, aucun piège |
| 4 | Consistency and Standards | 3 | Cohérent en interne, conventions respectées |
| 5 | Error Prevention | 3 | TrendingError + état vide couverts |
| 6 | Recognition Rather Than Recall | 2 | Pas de rang visible, pas d'affordance de lecture, rien n'indique l'action |
| 7 | Flexibility and Efficiency | 1 | Chemin unique : cliquer → page podcast → lire. Aucun raccourci, aucun quick-play |
| 8 | Aesthetic and Minimalist Design | 2 | Propre mais sans personnalité ; interdiction absolue déclenchée (grille identique) |
| 9 | Error Recovery | 3 | TrendingError + bouton Réessayer |
| 10 | Help and Documentation | 2 | Aucune aide contextuelle, aucun tooltip |
| **Total** | | **24/40** | **Acceptable — améliorations significatives requises** |

---

## Anti-Patterns Verdict

**AI slop ?** Oui, clairement.

**Évaluation LLM** : La grille déclenche l'interdiction absolue n°4 (« Identical card grids »). Vingt cellules identiques — même taille, même structure, même composition. Le podcast #1 tendance est visuellement indiscernable du #20. Le hover (`hover:bg-muted`) est fonctionnellement invisible en light mode (ΔL ≈ 4, sur un fond `oklch(0.99 0.006 80)` → muted `oklch(0.95 0.008 75)`). La palette ambre/terracotta — construite avec soin dans `globals.css` — est absente de l'expérience carte, sauf dans un badge genre de 10px à 70% d'opacité. Les polices custom (Heldane Text, Berkeley Mono, Redaction 35) sont chargées et déclarées ; aucune n'est utilisée dans la carte. C'est le design équivalent d'installer un V8 et de livrer la voiture avec des enjoliveurs plastique.

**Scan déterministe** : 0 finding. Le code est techniquement propre — pas de side-stripe borders, pas de gradient text, pas de glassmorphism. Le problème n'est pas ce qui est cassé, c'est ce qui est absent.

---

## Overall Impression

L'ossature est bonne. L'artwork est correctement dimensionné, les coupures de texte sont sensées, l'état vide et l'état d'erreur existent. Mais la carte ne raconte rien : elle ne dit pas que c'est une app d'écoute, elle ne montre pas le rang dans une liste tendance, elle n'utilise pas le vocabulaire visuel de la marque. C'est un squelette générique habillé d'une couleur ambre qu'on ne voit nulle part.

L'opportunité principale : différencier visuellement le top 3-5 et ajouter une affordance de lecture au hover — deux changements qui transforment une galerie d'images en une véritable interface de découverte audio.

---

## What's Working

**1. Hiérarchie texte correcte** — La troncature en 2 lignes pour le nom + 1 ligne pour l'artiste est un bon compromis. Le `leading-tight` évite l'écrasement sur les titres longs.

**2. Gestion des cas limites** — Empty state centré avec copy explicite, TrendingError avec retry : les deux états de bord sont traités proprement.

**3. Images optimisées** — `fill` + `sizes` bien calibré pour la grille responsive, `priority` sur les 5 premières cartes : les LCP sont traités sérieusement.

---

## Priority Issues

### [P1] Grille identique — interdiction absolue déclenchée

**What** : 20 cartes de structure et taille identiques. Aucune hiérarchie visuelle ne distingue #1 de #20.

**Why it matters** : Dans une liste tendance, le rang est la donnée décisionnelle primaire. Sans différenciation, l'utilisateur doit lire chaque titre pour comprendre le poids relatif. C'est une charge cognitive injustifiée sur la surface de découverte principale de l'app.

**Fix** : Traitement visuel distinct pour les 3 à 5 premières cartes — soit via des indicateurs de rang, soit via une mise en page différente pour le top (cartes plus grandes, rangée héro). Le plus minimal : numéros de rang affichés sur l'artwork (superposés, typographie Heldane).

**Suggested command** : `/impeccable layout`

---

### [P1] Aucune affordance de lecture sur le hover

**What** : Hover → `bg-muted`. C'est tout. Aucun bouton play, aucun overlay, aucune transformation de l'artwork.

**Why it matters** : C'est une app de podcast. La carte doit suggérer qu'on peut écouter. Sans affordance, l'utilisateur comprend "cliquer → page détail" mais pas "je peux commencer à écouter depuis ici". Le modèle mental est cassé.

**Fix** : Au hover, faire apparaître un overlay semi-transparent sur l'artwork avec le bouton PlayPause existant (déjà présent dans le projet). L'animation doit être subtile — `opacity-0 group-hover:opacity-100 transition-opacity duration-150`.

**Suggested command** : `/impeccable animate`

---

### [P1] Palette de marque absente de l'interaction

**What** : La primaire ambre `oklch(0.52 0.19 38)` n'apparaît que dans le badge genre à 70% d'opacité. Le hover utilise `bg-muted` (neutre). Aucune couleur de marque dans les états interactifs.

**Why it matters** : L'identité visuelle de l'app est construite autour de cette palette ambre/terracotta. La carte — surface la plus répétée de l'app — ne la reflète pas. L'utilisateur ne ressent jamais la marque pendant qu'il navigue.

**Fix** : Utiliser la couleur primaire dans au minimum un état interactif — par exemple un anneau de focus `ring-primary`, une teinte ambre légère sur le hover de l'artwork, ou un indicateur de rang en `text-primary`.

**Suggested command** : `/impeccable colorize`

---

### [P2] Rang absent d'une liste de tendances

**What** : Pas de numérotation, pas de différenciation de taille, pas d'indicateur de position dans le classement.

**Why it matters** : L'utilisateur a cliqué sur "Tendances" pour voir ce qui est populaire. Sans rang, la page affiche 20 podcasts sans priorité apparente. La promesse de la section n'est pas tenue visuellement.

**Fix** : Numéros de rang superposés sur l'artwork, coin inférieur gauche, en Berkeley Mono (font chargée, non utilisée). Exemple : `absolute bottom-1.5 left-1.5 font-berkeley text-[10px] text-white/80`.

**Suggested command** : `/impeccable layout`

---

### [P2] Typographie custom chargée, inutilisée

**What** : Heldane Text, Berkeley Mono, Redaction 35, Libre Baskerville — 4 polices chargées en page, aucune utilisée dans la carte.

**Why it matters** : Le nom du podcast est la donnée principale de la carte. Rendu en Heldane Text, il deviendrait immédiatement mémorable et distinctif. En Inter/Geist actuel, il est générique.

**Fix** : `font-heldane` sur `<p className="line-clamp-2 ...">` (nom du podcast). `font-berkeley` sur les indicateurs de rang (si ajoutés). Ne pas sur-mixer — deux polices max par carte.

**Suggested command** : `/impeccable typeset`

---

## Persona Red Flags

### Casey (Mobile, one-handed)

Parcours : arrive sur la page d'accueil sur iPhone 14 (390px), veut trouver un podcast tendance à écouter.

- **Badge genre illisible** : `text-[10px]` sur mobile = 10px physiques. En dessous du seuil de lisibilité confortable (≥ 11px). Casey plisse les yeux pour lire "SOCIÉTÉ ET CULTURE".
- **Hover inexistant** : Sur tactile, `hover:` ne se déclenche pas. L'affordance de lecture (si elle existait) serait invisible pour Casey.
- **Grille 2 colonnes** : Chaque carte fait ~185px de large. L'artwork est correctement dimensionné, mais les deux colonnes de texte sont très serrées. Les noms longs sont tronqués après 2 lignes avec aucun moyen de voir la suite.
- **Pas de skeleton** : Sur 3G, Casey voit un blanc pendant 2-3 secondes avant que les images n'apparaissent. Aucun feedback visuel de chargement.

### Jordan (First-Timer)

Parcours : arrive sur l'app pour la première fois, veut comprendre ce que font ces cartes.

- **Rien n'indique "écouter"** : Jordan voit des images carrées avec des titres. Sans icône de lecture, sans copy "Écouter", sans affordance audio visible, Jordan ne sait pas que c'est une app de podcast — il pense peut-être parcourir un catalogue de livres ou d'articles.
- **"Tendances" sans rang** : La section promet un classement mais n'en montre pas. Jordan s'attend à voir #1, #2, #3. L'absence crée une confusion sur la signification de la section.
- **Clic → page podcast** : Jordan clique sur une carte et arrive sur une page avec une liste d'épisodes. Il ne s'y attendait pas. Il cherche un bouton "retour" — il est dans le Header, ce qui est logique, mais pas immédiatement évident.

---

## Minor Observations

- `rounded-xl` sur le wrapper + `rounded-lg` sur l'image : le fond de la carte est visible dans les coins, créant un halo de 2-3px. Harmoniser en `rounded-lg` partout ou `overflow-hidden` sur le wrapper.
- `gap-4` uniforme dans la grille. Une légère variation de rythme (ex. `gap-x-4 gap-y-6`) donnerait plus d'espace vertical pour respirer entre les lignes.
- Le `shadow-sm → shadow-md` au hover est subtil et bien dosé. C'est le seul effet de hover qui fonctionne.
- En dark mode, `hover:bg-muted` (`oklch(0.22 0.014 42)`) est plus visible contre `oklch(0.13 0.01 40)` — la carte se comporte mieux en sombre qu'en clair, ce qui est paradoxal.
- `trackCount` disponible dans le type `Podcast` mais non affiché. "142 épisodes" sous le nom de l'artiste serait une info utile pour la décision d'abonnement.

---

## Questions to Consider

- "Et si les 3 premiers podcasts occupaient une rangée héro full-width, avec l'artwork en grand et le nom en Heldane Text — avant la grille des 17 restants ?"
- "Le badge genre est-il au bon endroit ? Pour la découverte, le genre aide à scanner plus que l'artiste — devrait-il remplacer le rang ou l'accompagner ?"
- "Qu'est-ce qu'une version confiante de cette carte ressentirait ? Moins de padding, plus de typographie, moins de neutralité."

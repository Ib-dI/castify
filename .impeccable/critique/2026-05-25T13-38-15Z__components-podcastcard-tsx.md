---
timestamp: 2026-05-25T13-38-15Z
slug: components-podcastcard-tsx
---
## Design Health Score
| # | Heuristique | Score | Problème |
|---|------------|-------|----------|
| 1 | Visibilité système | 3 | Rang lisible immédiatement |
| 2 | Correspondance réel | 2 | Forme badge vérifié Twitter — mauvaise sémantique |
| 4 | Cohérence & standards | 1 | #1DA1F2 étranger au système OKLCH/ambre |
| 8 | Esthétique minimale | 2 | Bleu Twitter sur palette ambre — clash sévère |
| **Total** | | **28/40** | Acceptable — un seul défaut critique |

## Priority Issues
[P0] Couleur hors-palette — #1DA1F2 (Twitter blue) incompatible avec palette ambre hue 38–42°. Fix: var(--primary). RÉSOLU.
[P1] Sémantique sceau "verified" — confusion rang vs certification.
[P2] fill="white" hardcodé — pas d'adaptation dark mode. Fix: var(--primary-foreground). RÉSOLU.

---
target: components/ScreenPlayer.tsx
total_score: 24
p0_count: 0
p1_count: 2
timestamp: 2026-05-24T17-39-55Z
slug: components-screenplayer-tsx
---
## Design Health Score

| # | Heuristic | Score |
|---|-----------|-------|
| 1 | Visibility of System Status | 2 |
| 2 | Match System / Real World | 3 |
| 3 | User Control and Freedom | 3 |
| 4 | Consistency and Standards | 3 |
| 5 | Error Prevention | 2 |
| 6 | Recognition Rather Than Recall | 3 |
| 7 | Flexibility and Efficiency | 2 |
| 8 | Aesthetic and Minimalist Design | 3 |
| 9 | Error Recovery | 1 |
| 10 | Help and Documentation | 2 |
| Total | | 24/40 |

## Anti-Patterns Verdict
Detector: clean (0 findings). LLM: passes AI slop test. Dynamic color tinting, Lottie buttons, pseudo-waveform all pass. No absolute bans triggered.

## Priority Issues
[P1] Speed button aria-label doesn't convey current value — "Vitesse" only
[P1] Sleep timer activation invisible to screen readers — no aria-live
[P2] Share action gives no user feedback — silent clipboard copy
[P2] mountedRef never set to false on unmount — dead guard + possible stale tint on episode change
[P3] podcast?.collectionName has no truncation

## Persona Red Flags
Sam: Three consecutive silent state changes (speed, sleep, share) — cannot verify any completed
Casey: Vertical waveform seek competes with root Framer Motion drag="y" dismiss gesture
Riley: Share clipboard error silent; artwork 404 silent; stale rgb tint on episode change

---
target: components/SearchBar.tsx
total_score: 20
p0_count: 0
p1_count: 2
timestamp: 2026-05-24T17-23-50Z
slug: components-searchbar-tsx
---
## Design Health Score

| # | Heuristic | Score | Key Issue |
|---|-----------|-------|-----------|
| 1 | Visibility of System Status | 2 | No feedback on submit, no validation message on empty search |
| 2 | Match System / Real World | 3 | French labels clear; country selector lacks context |
| 3 | User Control and Freedom | 2 | No clear-input button, silent empty-submit, no "all countries" escape |
| 4 | Consistency and Standards | 3 | shadcn consistent; submit button icon-only vs text elsewhere |
| 5 | Error Prevention | 2 | No inline validation, no character limit, empty search swallowed silently |
| 6 | Recognition Rather Than Recall | 2 | No history, no autocomplete, country filter meaning opaque |
| 7 | Flexibility and Efficiency | 1 | No autofocus, no Cmd+K shortcut, Enter works but nothing else |
| 8 | Aesthetic and Minimalist Design | 3 | Clean form, country selector is overhead every user pays |
| 9 | Error Recovery | 1 | Zero error messages, silent failures, no recovery path |
| 10 | Help and Documentation | 1 | No tooltip on country filter, no hint about search scope |
| **Total** | | **20/40** | **Acceptable** |

## Anti-Patterns Verdict
Detector: clean (0 findings). LLM: no absolute bans. Compositionally generic: input + dropdown + icon-button is textbook. Missing personality.

## Priority Issues
[P1] Input has no accessible label — screen reader announces "unlabeled"
[P1] Empty-submit fails silently — no feedback, looks broken
[P2] No input clear affordance — no X button, painful on mobile
[P2] Country selector has no contextual label — "Marché" or tooltip needed
[P3] No loading indicator on submit

## Persona Red Flags
Sam: unlabeled input and select, no announcements on silent fail
Casey: fat-finger risk on Select/Button pair, no X clear, unclear submit target
Riley: empty/space submit silent (correct but no feedback), 500-char URL edge case unhandled

## Minor Observations
- w-36 Select could clip longer country names; use min-w-[9rem]
- Add role="search" on the form element
- Country change doesn't re-trigger search; behavior ambiguous
- No autoComplete="off" decision made explicit

---
target: app/globals.css
total_score: 16
p0_count: 1
p1_count: 2
timestamp: 2026-05-24T17-59-07Z
slug: app-globals-css
---
## Color Strategy Assessment

Current state: All tokens except --destructive have chroma = 0. Pure achromatic — the shadcn "neutral" preset untouched.

Scored heuristics (color-relevant only):
- Match System/Real World: 1 — Shell contradicts audio/immersive product identity
- Consistency/Standards: 1 — secondary=muted=accent collapse to same value  
- Recognition: 1 — zero brand memorability in shell
- Aesthetic/Minimalist: 1 — absence of choice isn't minimalism

Detector: 1 warning — Inter Variable flagged as overused font (line 22). 
Note: body actually uses Geist Sans; Inter is secondary utility face.

## Priority Issues
[P0] Zero brand chroma — all tokens achromatic except --destructive
[P1] --secondary, --muted, --accent identical values (oklch 0.97 0 0 in light)
[P1] --primary is near-black in light mode — reads as form submit not play CTA
[P2] Inter Variable declared but body uses Geist Sans — dead font load

## Proposed directions
A: Terracotta/Amber hue 35-45 — warm, analogue-era recording studio feel
B: Deep Violet/Indigo hue 275-290 — cinematic, immersive, night-native
C: Forest/Charcoal Green hue 155-165 — calm, outdoor walk energy, no podcast app uses it

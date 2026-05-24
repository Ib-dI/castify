export function generateWaveform(seed: number, bars: number): number[] {
  let s = seed >>> 0

  function rand(): number {
    s = (s + 0x6d2b79f5) >>> 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }

  const raw = Array.from({ length: bars }, () => 0.15 + rand() * 0.85)

  return raw.map((v, i) => {
    const prev = raw[i - 1] ?? v
    const next = raw[i + 1] ?? v
    return prev * 0.25 + v * 0.5 + next * 0.25
  })
}

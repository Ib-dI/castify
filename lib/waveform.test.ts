import { describe, it, expect } from "vitest"
import { generateWaveform } from "./waveform"

describe("generateWaveform", () => {
  it("retourne le bon nombre de barres", () => {
    expect(generateWaveform(12345, 50)).toHaveLength(50)
  })

  it("toutes les valeurs sont entre 0 et 1", () => {
    const bars = generateWaveform(99, 40)
    for (const v of bars) {
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThanOrEqual(1)
    }
  })

  it("est déterministe pour le même seed", () => {
    expect(generateWaveform(42, 30)).toEqual(generateWaveform(42, 30))
  })

  it("produit des résultats différents pour des seeds différents", () => {
    expect(generateWaveform(1, 30)).not.toEqual(generateWaveform(2, 30))
  })
})

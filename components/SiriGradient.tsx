"use client"

import { useEffect, useRef } from "react"

interface SiriGradientProps {
  rgb: [number, number, number] | null
  isPlaying: boolean
}

export function SiriGradient({ rgb, isPlaying }: SiriGradientProps) {
  const b1 = useRef<HTMLDivElement>(null)
  const b2 = useRef<HTMLDivElement>(null)
  const b3 = useRef<HTMLDivElement>(null)
  const rafRef = useRef<number | null>(null)
  const playRef = useRef(isPlaying)

  useEffect(() => { playRef.current = isPlaying }, [isPlaying])

  useEffect(() => {
    let t = 0
    const loop = () => {
      t += 0.016 // t ≈ real seconds at 60fps
      const blob1 = b1.current
      const blob2 = b2.current
      const blob3 = b3.current
      if (!blob1 || !blob2 || !blob3) { rafRef.current = requestAnimationFrame(loop); return }

      const playing = playRef.current
      // Playing: speech-rate frequencies (0.9–1.3 Hz syllables + slower harmonics)
      // Paused: slow breathing at 1/5th speed
      const sp = playing ? 1.0 : 0.18
      const s = (f: number, ph: number) => Math.sin(t * f * sp + ph)

      // Sum of harmonics — creates organic, beat-like pulsing similar to voice rhythm
      const v1 = (s(5.5, 0.0) * 0.40 + s(3.7, 1.1) * 0.35 + s(8.1, 2.3) * 0.15 + s(1.3, 0.5) * 0.10) * 0.5 + 0.5
      const v2 = (s(4.2, 2.1) * 0.40 + s(7.1, 3.2) * 0.30 + s(2.8, 0.8) * 0.20 + s(9.3, 1.7) * 0.10) * 0.5 + 0.5
      const v3 = (s(6.8, 4.2) * 0.40 + s(3.3, 0.4) * 0.35 + s(1.7, 3.5) * 0.15 + s(10.2, 2.9) * 0.10) * 0.5 + 0.5

      // Slow positional drift keeps blobs alive even at same frequency peak
      blob1.style.transform = `translate(${-5  + s(0.38, 0.0) * 22 + v1 * 22}%, ${-10 + s(0.30, 1.0) * 14}%) scale(${0.75 + v1 * 0.65})`
      blob1.style.opacity = String(0.55 + v1 * 0.40)

      blob2.style.transform = `translate(${38  + s(0.46, 2.0) * 18 + v2 * 16}%, ${15  + s(0.40, 3.0) * 20}%) scale(${0.70 + v2 * 0.60})`
      blob2.style.opacity = String(0.50 + v2 * 0.45)

      blob3.style.transform = `translate(${8   + s(0.55, 4.0) * 16}%, ${44  + s(0.48, 5.0) * 18 + v3 * 14}%) scale(${0.70 + v3 * 0.55})`
      blob3.style.opacity = String(0.50 + v3 * 0.40)

      rafRef.current = requestAnimationFrame(loop)
    }
    rafRef.current = requestAnimationFrame(loop)
    return () => { if (rafRef.current !== null) cancelAnimationFrame(rafRef.current) }
  }, [])

  const [r, g, bv] = rgb ?? [50, 60, 120]
  const c1 = `rgb(${r}, ${g}, ${bv})`
  const c2 = `rgb(${Math.min(255, Math.round(r * 1.1 + 15))}, ${Math.round(g * 0.85)}, ${Math.max(0, Math.round(bv * 0.6))})`
  const c3 = `rgb(${Math.max(0, Math.round(r * 0.6))}, ${Math.round(g * 0.85)}, ${Math.min(255, Math.round(bv * 1.1 + 15))})`

  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden>
      <div className="absolute inset-0" style={{ filter: "blur(80px)", transform: "scale(1.4)" }}>
        <div
          ref={b1}
          className="absolute rounded-full"
          style={{ width: "80%", height: "80%", top: "-15%", left: "-10%", background: c1, willChange: "transform, opacity" }}
        />
        <div
          ref={b2}
          className="absolute rounded-full"
          style={{ width: "75%", height: "75%", top: "20%", right: "-15%", background: c2, willChange: "transform, opacity" }}
        />
        <div
          ref={b3}
          className="absolute rounded-full"
          style={{ width: "70%", height: "70%", top: "55%", left: "5%", background: c3, willChange: "transform, opacity" }}
        />
      </div>
    </div>
  )
}

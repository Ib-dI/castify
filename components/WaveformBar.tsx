"use client"

import { generateWaveform } from "@/lib/waveform"
import { startTransition, useCallback, useEffect, useMemo, useRef, useState } from "react"

const BAR_PX = 5 // target bar width in pixels — keeps density consistent across screen sizes

function formatTime(s: number): string {
  if (!isFinite(s) || s < 0) return "0:00"
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = Math.floor(s % 60)
  if (h > 0)
    return `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`
  return `${m}:${String(sec).padStart(2, "0")}`
}

interface WaveformBarProps {
  trackId: number
  position: number
  duration: number
  onSeek: (position: number) => void
  color?: string
}

export function WaveformBar({
  trackId,
  position,
  duration,
  onSeek,
  color = "white",
}: WaveformBarProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [barCount, setBarCount] = useState(100)
  const bars = useMemo(() => generateWaveform(trackId, barCount), [trackId, barCount])
  const [isDragging, setIsDragging] = useState(false)
  const [dragRatio, setDragRatio] = useState(0)
  // Maintient la position visuelle après le release, jusqu'à ce que l'audio confirme le seek
  const [pendingScrubRatio, setPendingScrubRatio] = useState<number | null>(null)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => {
      const w = entry.contentRect.width
      if (w > 0) setBarCount(Math.max(20, Math.round(w / BAR_PX)))
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const progress = duration > 0 ? position / duration : 0

  // Efface le pending scrub dès que l'audio rattrape la position demandée (±3s)
  useEffect(() => {
    if (pendingScrubRatio !== null && duration > 0) {
      if (Math.abs(position - pendingScrubRatio * duration) < 3) {
        startTransition(() => setPendingScrubRatio(null))
      }
    }
  }, [position, duration, pendingScrubRatio])

  const displayRatio = isDragging
    ? dragRatio
    : pendingScrubRatio !== null
      ? pendingScrubRatio
      : progress
  const remaining = Math.max(0, duration - position)

  const getRatio = useCallback((clientX: number): number => {
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return 0
    return Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
  }, [])

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      e.currentTarget.setPointerCapture(e.pointerId)
      setIsDragging(true)
      setDragRatio(getRatio(e.clientX))
    },
    [getRatio]
  )

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!isDragging) return
      setDragRatio(getRatio(e.clientX))
    },
    [isDragging, getRatio]
  )

  const handlePointerUp = useCallback(
    (e: React.PointerEvent) => {
      if (!isDragging) return
      const ratio = getRatio(e.clientX)
      setPendingScrubRatio(ratio)  // garde la position visuelle jusqu'à confirmation audio
      setIsDragging(false)
      onSeek(ratio * duration)
    },
    [isDragging, getRatio, duration, onSeek]
  )

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (duration <= 0) return
      if (e.key === "Home") { e.preventDefault(); onSeek(0); return }
      if (e.key === "End") { e.preventDefault(); onSeek(duration); return }
      let delta = 0
      if (e.key === "ArrowLeft" || e.key === "ArrowDown") delta = -5
      else if (e.key === "ArrowRight" || e.key === "ArrowUp") delta = 5
      else return
      e.preventDefault()
      onSeek(Math.max(0, Math.min(duration, position + delta)))
    },
    [duration, position, onSeek]
  )

  return (
    <div className="w-full select-none">
      <div
        ref={containerRef}
        role="slider"
        tabIndex={0}
        aria-label="Progression de l'épisode"
        aria-valuemin={0}
        aria-valuemax={Math.round(duration)}
        aria-valuenow={Math.round(position)}
        className="relative flex items-center gap-px h-16 cursor-pointer py-2 touch-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 rounded"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
      >
        {bars.map((height, i) => {
          const barRatio = (i + 0.5) / barCount
          const active = barRatio <= displayRatio
          return (
            <div
              key={i}
              className="flex-1 min-w-0 rounded-sm"
              style={{
                height: `${Math.round(height * 100)}%`,
                backgroundColor: active ? color : "rgba(255,255,255,0.7)",
              }}
            />
          )
        })}

        {/* Thumb */}
        <div
          className="absolute rounded-full bg-white pointer-events-none"
          style={{
            left: `${displayRatio * 100}%`,
            top: "50%",
            width: isDragging ? 20 : 14,
            height: isDragging ? 20 : 14,
            transform: "translate(-50%, -50%)",
            transition: isDragging
              ? "none"
              : "width 120ms, height 120ms",
          }}
        />
      </div>

      <div className="flex justify-between tabular-nums text-sm text-white/60 -mt-1">
        <span>{formatTime(position)}</span>
        <span>-{formatTime(remaining)}</span>
      </div>
    </div>
  )
}

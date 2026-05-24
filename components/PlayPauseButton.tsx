"use client"

import { motion } from "framer-motion"
import { cn } from "@/lib/utils"

interface PlayPauseButtonProps {
  isPlaying: boolean
  onClick: () => void
  size?: number
  className?: string
  /** Couleur explicite de l'icône (ex: bgColor du ScreenPlayer pour l'effet Pocket Casts). Sinon currentColor. */
  iconColor?: string
  /** Couleur explicite du cercle. Sinon la classe bg-* de className s'applique. */
  circleColor?: string
  disabled?: boolean
}

export function PlayPauseButton({
  isPlaying,
  onClick,
  size = 72,
  className,
  iconColor,
  circleColor,
  disabled = false,
}: PlayPauseButtonProps) {
  const iconSize = Math.round(size * 0.44)
  const fill = iconColor ?? "currentColor"

  return (
    <motion.button
      onClick={onClick}
      disabled={disabled}
      whileTap={{ scale: 0.91 }}
      transition={{ type: "spring", stiffness: 400, damping: 20 }}
      aria-label={isPlaying ? "Pause" : "Lecture"}
      className={cn(
        "relative flex shrink-0 items-center justify-center rounded-full",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current/40",
        "disabled:opacity-40",
        className,
      )}
      style={{
        width: size,
        height: size,
        backgroundColor: circleColor,
        transition: "background-color 0.4s ease, color 0.4s ease",
      }}
    >
      {/* Play triangle */}
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 24 24"
        aria-hidden
        style={{
          position: "absolute",
          fill,
          transition: "fill 0.4s ease, opacity 0.15s ease, transform 0.15s ease",
          transitionDelay: isPlaying ? "0ms, 0ms, 0ms" : "0ms, 55ms, 55ms",
          opacity: isPlaying ? 0 : 1,
          transform: isPlaying ? "scale(0.55)" : "scale(1)",
          marginLeft: "2px",
        }}
      >
        <path d="M6.5 4.5c-0.9-0.6-2 0-2 1.2v12.6c0 1.2 1.1 1.8 2 1.2l12.5-6.3c0.9-0.5 0.9-1.9 0-2.4z" />
      </svg>

      {/* Pause bars */}
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 24 24"
        aria-hidden
        style={{
          position: "absolute",
          fill,
          transition: "fill 0.4s ease, opacity 0.15s ease, transform 0.15s ease",
          transitionDelay: isPlaying ? "0ms, 55ms, 55ms" : "0ms, 0ms, 0ms",
          opacity: isPlaying ? 1 : 0,
          transform: isPlaying ? "scale(1)" : "scale(0.55)",
        }}
      >
        <rect x="4" y="4" width="7" height="16" rx="2" />
        <rect x="14" y="4" width="7" height="16" rx="2" />
      </svg>
    </motion.button>
  )
}

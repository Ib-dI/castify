"use client"

import { useEffect, useRef } from "react"
import Lottie, { type LottieRefCurrentProps } from "lottie-react"
import largeAnimation from "@/assets/lottie/large_play_button.json"
import miniAnimation from "@/assets/lottie/mini_player_play_button.json"

// Pocket Casts frame map (20 frames @ 60fps)
// 0 = pause icon, 10 = play icon, 20 = pause icon (end of cycle)
const FRAME_PAUSE = 0
const FRAME_PLAY = 10
const FRAME_END = 20

interface PlayPauseButtonProps {
  isPlaying: boolean
  onClick: () => void
  size?: number
  variant?: "large" | "mini"
  disabled?: boolean
}

export function PlayPauseButton({
  isPlaying,
  onClick,
  size = 72,
  variant = "large",
  disabled = false,
}: PlayPauseButtonProps) {
  const lottieRef = useRef<LottieRefCurrentProps>(null)
  const isMountedRef = useRef(false)

  useEffect(() => {
    if (!isMountedRef.current) {
      isMountedRef.current = true
      // Afficher l'icône correcte immédiatement sans animation
      lottieRef.current?.goToAndStop(isPlaying ? FRAME_PAUSE : FRAME_PLAY, true)
      return
    }

    if (isPlaying) {
      // Transition play → pause
      lottieRef.current?.playSegments([FRAME_PLAY, FRAME_END], true)
    } else {
      // Transition pause → play
      lottieRef.current?.playSegments([FRAME_PAUSE, FRAME_PLAY], true)
    }
  }, [isPlaying])

  const animationData = variant === "mini" ? miniAnimation : largeAnimation

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={isPlaying ? "Pause" : "Lecture"}
      className={`flex items-center rotate-0 justify-center rounded-full transition-transform active:scale-95 disabled:opacity-40 ${variant === "mini" ? "bg-gray-600/30" : "bg-white"}`}
      style={{ width: size, height: size }}
    >
      <Lottie
        lottieRef={lottieRef}
        animationData={animationData}
        autoplay={false}
        loop={false}
        style={{ width: size * 0.6, height: size * 0.6 }}
      />
    </button>
  )
}

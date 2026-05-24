"use client"

import { useCallback, useRef } from "react"
import Lottie, { type LottieRefCurrentProps } from "lottie-react"
import animationData from "@/assets/lottie/skip_button.json"

interface SkipButtonProps {
  seconds: number
  direction: "back" | "forward"
  onClick: () => void
  size?: number
}

export function SkipButton({
  seconds,
  direction,
  onClick,
  size = 46,
}: SkipButtonProps) {
  const lottieRef = useRef<LottieRefCurrentProps>(null)

  const handleClick = useCallback(() => {
    lottieRef.current?.goToAndPlay(0, true)
    onClick()
  }, [onClick])

  return (
    <button
      onClick={handleClick}
      aria-label={direction === "back" ? `Reculer ${seconds}s` : `Avancer ${seconds}s`}
      className="relative flex items-center justify-center rounded-full transition-transform active:scale-95"
      style={{ width: size, height: size }}
    >
      {/* Animation miroir pour "avancer" */}
      <div
        style={{
          transform: direction === "forward" ? "scaleX(-1)" : undefined,
          width: size,
          height: size,
        }}
      >
        <Lottie
          lottieRef={lottieRef}
          animationData={animationData}
          autoplay={false}
          loop={false}
          style={{ width: size, height: size }}
        />
      </div>

      {/* Nombre de secondes centré sur l'icône */}
      <span
        className="absolute flex items-center justify-center pt-2 text-xs font-bold pointer-events-none text-white"
        style={{ inset: 0 }}
      >
        {seconds}
      </span>
    </button>
  )
}

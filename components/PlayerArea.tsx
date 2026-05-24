"use client"

import { LayoutGroup, AnimatePresence } from "framer-motion"
import { usePlayer } from "./PlayerProvider"
import { AudioEngine } from "./AudioEngine"
import { MiniPlayer } from "./MiniPlayer"
import { ScreenPlayer } from "./ScreenPlayer"

export function PlayerArea() {
  const { isScreenOpen } = usePlayer()

  return (
    <LayoutGroup>
      <AudioEngine />
      <AnimatePresence mode="wait">
        {!isScreenOpen && <MiniPlayer key="mini" />}
      </AnimatePresence>
      <AnimatePresence mode="wait">
        {isScreenOpen && <ScreenPlayer key="screen" />}
      </AnimatePresence>
    </LayoutGroup>
  )
}

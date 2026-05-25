"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ChevronUp } from "lucide-react"
import { usePlayer } from "./PlayerProvider"
import { PlayPauseButton } from "./PlayPauseButton"
import { cn, formatDuration } from "@/lib/utils"

function formatReleaseDate(dateStr: string): string {
  const date = new Date(dateStr)
  const now = new Date()
  const diffDays = Math.floor((now.setHours(0,0,0,0) - date.setHours(0,0,0,0)) / 86_400_000)
  if (diffDays === 0) return "Aujourd'hui"
  if (diffDays === 1) return "Hier"
  const d = new Date(dateStr)
  const sameYear = d.getFullYear() === new Date().getFullYear()
  return d.toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    ...(sameYear ? {} : { year: "numeric" }),
  })
}
import type { Episode, Podcast } from "@/lib/getPodcast"

interface EpisodeRowProps {
  episode: Episode
  podcast: Podcast
}

export function EpisodeRow({ episode, podcast }: EpisodeRowProps) {
  const { episode: current, isPlaying, play, pause, audioRef, openScreen } = usePlayer()
  const [expanded, setExpanded] = useState(false)

  const isActive = current?.trackId === episode.trackId
  const isCurrentlyPlaying = isActive && isPlaying

  const detail = episode.description || episode.shortDescription || null

  function handlePlay() {
    if (isActive) {
      if (isPlaying) pause()
      else audioRef.current?.play()
    } else {
      play(episode, podcast)
    }
  }

  return (
    <div className="py-3">
      {/* Main row */}
      <div className="flex items-center gap-3">
        {/* Titre + métadonnées — ouvre le ScreenPlayer si actif, sinon expand */}
        <button
          className="flex-1 min-w-0 text-left"
          onClick={isActive ? openScreen : () => setExpanded((v) => !v)}
          aria-expanded={isActive ? undefined : expanded}
        >
          <p
            className={cn(
              "line-clamp-1 text-sm font-medium",
              isActive && "text-primary",
            )}
          >
            {episode.trackName}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {formatReleaseDate(episode.releaseDate)}
            {episode.trackTimeMillis
              ? ` · ${formatDuration(episode.trackTimeMillis)}`
              : ""}
          </p>
        </button>

        {/* Chevron */}
        <motion.button
          onClick={() => setExpanded((v) => !v)}
          animate={{ rotate: expanded ? 0 : 180 }}
          transition={{ type: "spring", stiffness: 200, damping: 22 }}
          className="shrink-0 flex items-center justify-center h-8 w-8 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          aria-label={expanded ? "Réduire" : "Voir les détails"}
        >
          <ChevronUp className="h-4 w-4" />
        </motion.button>

        {/* Bouton play */}
        <PlayPauseButton
          isPlaying={isCurrentlyPlaying}
          onClick={handlePlay}
          size={44}
          className={cn(
            "shrink-0 bg-muted text-muted-foreground",
            isActive && "bg-primary text-primary-foreground",
          )}
        />
      </div>

      {/* Détails expandables */}
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            key="details"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 26, opacity: { duration: 0.18 } }}
            className="overflow-hidden"
          >
            <div className="pt-2 pb-1 pr-20">
              {detail ? (
                <p className="text-xs text-muted-foreground leading-relaxed line-clamp-4">
                  {detail}
                </p>
              ) : (
                <p className="text-xs text-muted-foreground/50 italic">
                  Pas de description disponible.
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

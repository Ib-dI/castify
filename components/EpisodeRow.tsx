"use client"

import { usePlayer } from "./PlayerProvider"
import { formatDuration } from "@/lib/utils"
import { Play, Pause } from "lucide-react"
import type { Episode, Podcast } from "@/lib/getPodcast"

interface EpisodeRowProps {
  episode: Episode
  podcast: Podcast
}

export function EpisodeRow({ episode, podcast }: EpisodeRowProps) {
  const { episode: current, isPlaying, play, pause } = usePlayer()

  const isActive = current?.trackId === episode.trackId
  const isCurrentlyPlaying = isActive && isPlaying

  function handleClick() {
    if (isActive) {
      if (isPlaying) pause()
      else play(episode, podcast)
    } else {
      play(episode, podcast)
    }
  }

  return (
    <div className="flex items-center gap-3 py-3">
      {/* Titre + métadonnées */}
      <div className="flex-1 min-w-0">
        <p
          className={`line-clamp-1 text-sm font-medium ${
            isActive ? "text-primary" : ""
          }`}
        >
          {episode.trackName}
        </p>
        <p className="text-xs text-muted-foreground">
          {new Date(episode.releaseDate).toLocaleDateString("fr-FR", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
          {episode.trackTimeMillis
            ? ` · ${formatDuration(episode.trackTimeMillis)}`
            : ""}
        </p>
      </div>

      {/* Bouton play */}
      <button
        onClick={handleClick}
        aria-label={isCurrentlyPlaying ? "Pause" : "Lire"}
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors ${
          isActive
            ? "bg-primary text-primary-foreground"
            : "bg-muted hover:bg-muted/80"
        }`}
      >
        {isCurrentlyPlaying ? (
          <Pause className="h-4 w-4" />
        ) : (
          <Play className="h-4 w-4 ml-0.5" />
        )}
      </button>
    </div>
  )
}

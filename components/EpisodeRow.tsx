"use client"

import { usePlayer } from "./PlayerProvider"
import { PlayPauseButton } from "./PlayPauseButton"
import { cn, formatDuration } from "@/lib/utils"
import type { Episode, Podcast } from "@/lib/getPodcast"

interface EpisodeRowProps {
  episode: Episode
  podcast: Podcast
}

export function EpisodeRow({ episode, podcast }: EpisodeRowProps) {
  const { episode: current, isPlaying, play, pause, audioRef } = usePlayer()

  const isActive = current?.trackId === episode.trackId
  const isCurrentlyPlaying = isActive && isPlaying

  function handleClick() {
    if (isActive) {
      if (isPlaying) pause()
      else audioRef.current?.play()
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
      <PlayPauseButton
        isPlaying={isCurrentlyPlaying}
        onClick={handleClick}
        size={44}
        className={cn(
          "bg-muted text-muted-foreground",
          isActive && "bg-primary text-primary-foreground",
        )}
      />
    </div>
  )
}

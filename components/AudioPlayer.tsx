"use client"

import Image from "next/image"
import { usePlayer } from "./PlayerProvider"

export function AudioPlayer() {
  const { episode, podcast, audioRef, setIsPlaying } = usePlayer()

  if (!episode) return null

  const artwork =
    episode.artworkUrl160 ??
    episode.artworkUrl100 ??
    podcast?.artworkUrl100

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 border-t bg-card shadow-xl">
      <div className="mx-auto flex max-w-225 items-center gap-3 p-3">
        {artwork && (
          <Image
            src={artwork}
            alt={episode.trackName}
            width={48}
            height={48}
            className="shrink-0 rounded"
          />
        )}
        <div className="hidden min-w-0 flex-1 sm:block">
          <p className="line-clamp-1 text-sm font-medium">{episode.trackName}</p>
          <p className="line-clamp-1 text-xs text-muted-foreground">
            {podcast?.collectionName}
          </p>
        </div>
        <audio
          key={episode.trackId}
          ref={audioRef}
          src={episode.episodeUrl}
          autoPlay
          controls
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onEnded={() => setIsPlaying(false)}
          className="h-10 flex-1"
        />
      </div>
    </div>
  )
}

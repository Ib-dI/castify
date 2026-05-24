"use client"

import { useEffect, useRef } from "react"
import type { RefObject } from "react"
import type { Episode } from "@/lib/getPodcast"

const storageKey = (trackId: number) => `castify-position-${trackId}`

export function usePlaybackPersistence(
  audioRef: RefObject<HTMLAudioElement | null>,
  episode: Episode | null
) {
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Restaurer la position sauvegardée au changement d'épisode
  useEffect(() => {
    if (!episode) return
    const audio = audioRef.current
    if (!audio) return

    const raw = localStorage.getItem(storageKey(episode.trackId))
    if (!raw) return

    let saved: { position: number }
    try {
      saved = JSON.parse(raw)
    } catch {
      return
    }

    const restore = () => {
      if (isFinite(audio.duration) && saved.position < audio.duration - 10) {
        audio.currentTime = saved.position
      }
    }

    if (audio.readyState >= HTMLMediaElement.HAVE_METADATA) {
      restore()
    } else {
      audio.addEventListener("loadedmetadata", restore, { once: true })
      return () => audio.removeEventListener("loadedmetadata", restore)
    }
  }, [episode?.trackId, audioRef])

  // Sauvegarder la position toutes les 5s via debounce sur timeupdate
  useEffect(() => {
    const audio = audioRef.current
    if (!audio || !episode) return

    const handler = () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
      debounceRef.current = setTimeout(() => {
        try {
          localStorage.setItem(
            storageKey(episode.trackId),
            JSON.stringify({ position: audio.currentTime })
          )
        } catch {
          // localStorage plein ou bloqué (navigation privée)
        }
      }, 5000)
    }

    audio.addEventListener("timeupdate", handler)
    return () => {
      audio.removeEventListener("timeupdate", handler)
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [episode?.trackId, audioRef])
}

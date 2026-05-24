"use client"

import {
  createContext,
  useContext,
  useReducer,
  useRef,
  type ReactNode,
  type RefObject,
} from "react"
import type { Episode, Podcast } from "@/lib/getPodcast"

interface PlayerState {
  episode: Episode | null
  podcast: Podcast | null
  isPlaying: boolean
}

type PlayerAction =
  | { type: "PLAY"; episode: Episode; podcast: Podcast }
  | { type: "SET_IS_PLAYING"; isPlaying: boolean }

function playerReducer(state: PlayerState, action: PlayerAction): PlayerState {
  switch (action.type) {
    case "PLAY":
      return { episode: action.episode, podcast: action.podcast, isPlaying: true }
    case "SET_IS_PLAYING":
      return { ...state, isPlaying: action.isPlaying }
    default:
      return state
  }
}

interface PlayerContextValue extends PlayerState {
  play: (episode: Episode, podcast: Podcast) => void
  pause: () => void
  setIsPlaying: (value: boolean) => void
  audioRef: RefObject<HTMLAudioElement | null>
}

const PlayerContext = createContext<PlayerContextValue | null>(null)

export function usePlayer(): PlayerContextValue {
  const ctx = useContext(PlayerContext)
  if (!ctx) throw new Error("usePlayer must be used within PlayerProvider")
  return ctx
}

export function PlayerProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(playerReducer, {
    episode: null,
    podcast: null,
    isPlaying: false,
  })
  const audioRef = useRef<HTMLAudioElement | null>(null)

  function play(episode: Episode, podcast: Podcast) {
    dispatch({ type: "PLAY", episode, podcast })
  }

  function pause() {
    audioRef.current?.pause()
    dispatch({ type: "SET_IS_PLAYING", isPlaying: false })
  }

  function setIsPlaying(value: boolean) {
    dispatch({ type: "SET_IS_PLAYING", isPlaying: value })
  }

  return (
    <PlayerContext.Provider value={{ ...state, play, pause, setIsPlaying, audioRef }}>
      {children}
    </PlayerContext.Provider>
  )
}

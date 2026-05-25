"use client"

import {
  createContext,
  useCallback,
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
  duration: number
  position: number
  playbackRate: number
  isScreenOpen: boolean
}

type PlayerAction =
  | { type: "PLAY"; episode: Episode; podcast: Podcast }
  | { type: "SET_IS_PLAYING"; isPlaying: boolean }
  | { type: "SET_DURATION"; duration: number }
  | { type: "SET_POSITION"; position: number }
  | { type: "SET_PLAYBACK_RATE"; rate: number }
  | { type: "SET_SCREEN_OPEN"; open: boolean }

function playerReducer(state: PlayerState, action: PlayerAction): PlayerState {
  switch (action.type) {
    case "PLAY":
      return { ...state, episode: action.episode, podcast: action.podcast, isPlaying: true, position: 0, duration: 0 }
    case "SET_IS_PLAYING":
      return { ...state, isPlaying: action.isPlaying }
    case "SET_DURATION":
      return { ...state, duration: action.duration }
    case "SET_POSITION":
      return { ...state, position: action.position }
    case "SET_PLAYBACK_RATE":
      return { ...state, playbackRate: action.rate }
    case "SET_SCREEN_OPEN":
      return { ...state, isScreenOpen: action.open }
    default:
      return state
  }
}

interface PlayerContextValue extends PlayerState {
  play: (episode: Episode, podcast: Podcast) => void
  pause: () => void
  setIsPlaying: (value: boolean) => void
  setDuration: (duration: number) => void
  setPosition: (position: number) => void
  seek: (position: number) => void
  setPlaybackRate: (rate: number) => void
  openScreen: () => void
  closeScreen: () => void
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
    duration: 0,
    position: 0,
    playbackRate: 1,
    isScreenOpen: false,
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

  const setDuration = useCallback((duration: number) => {
    dispatch({ type: "SET_DURATION", duration })
  }, [])

  const setPosition = useCallback((position: number) => {
    dispatch({ type: "SET_POSITION", position })
  }, [])

  function seek(position: number) {
    if (audioRef.current) audioRef.current.currentTime = position
  }

  function setPlaybackRate(rate: number) {
    dispatch({ type: "SET_PLAYBACK_RATE", rate })
  }

  function openScreen() {
    dispatch({ type: "SET_SCREEN_OPEN", open: true })
  }

  function closeScreen() {
    dispatch({ type: "SET_SCREEN_OPEN", open: false })
  }

  return (
    <PlayerContext.Provider
      value={{
        ...state,
        play,
        pause,
        setIsPlaying,
        setDuration,
        setPosition,
        seek,
        setPlaybackRate,
        openScreen,
        closeScreen,
        audioRef,
      }}
    >
      {children}
    </PlayerContext.Provider>
  )
}

"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Image from "next/image"
import { motion, AnimatePresence } from "framer-motion"
import { ChevronUp } from "lucide-react"
import { fac } from "@/lib/colorExtractor"
import { upgradeArtwork } from "@/lib/utils"
import type { Podcast } from "@/lib/getPodcast"

interface PodcastHeaderProps {
  podcast: Podcast
  onColorExtracted?: (rgb: [number, number, number]) => void
}

const springSpec = { type: "spring", stiffness: 200, damping: 22 } as const

export function PodcastHeader({ podcast, onColorExtracted }: PodcastHeaderProps) {
  const [isDark, setIsDark] = useState<boolean | null>(null)
  const [isExpanded, setIsExpanded] = useState(true)
  const mountedRef = useRef(true)
  const blurImgRef = useRef<HTMLImageElement>(null)

  const hasDetails = !!(podcast.description || podcast.feedUrl || podcast.trackCount || podcast.genres?.length || podcast.releaseDate)

  useEffect(() => {
    mountedRef.current = true
    return () => { mountedRef.current = false }
  }, [])

  const extractColor = useCallback((img: HTMLImageElement) => {
    fac
      .getColorAsync(img)
      .then((color) => {
        if (!mountedRef.current) return
        setIsDark(color.isDark)
        onColorExtracted?.([color.value[0], color.value[1], color.value[2]])
      })
      .catch((err) => {
        if (process.env.NODE_ENV === "development") {
          console.warn("[PodcastHeader] color extraction failed", err)
        }
      })
  }, [onColorExtracted])

  useEffect(() => {
    const resetTimeout = window.setTimeout(() => {
      setIsDark(null)
    }, 0)

    const img = blurImgRef.current
    if (img?.complete && img.naturalWidth > 0) {
      extractColor(img)
    }

    return () => {
      window.clearTimeout(resetTimeout)
    }
  }, [podcast.collectionId, extractColor])

  const handleBlurLoad = useCallback(
    (e: React.SyntheticEvent<HTMLImageElement>) => {
      extractColor(e.currentTarget)
    },
    [extractColor]
  )

  const blurSrc = podcast.artworkUrl600 ?? upgradeArtwork(podcast.artworkUrl100) ?? podcast.artworkUrl100
  const artworkSrc = podcast.artworkUrl600 ?? upgradeArtwork(podcast.artworkUrl100) ?? podcast.artworkUrl100
  const overlayOpacity = isDark === false ? "bg-black/45" : "bg-black/20"

  return (
    <div className="relative overflow-hidden rounded-xl">
      {/* Blurred background */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={blurImgRef}
        src={blurSrc}
        alt=""
        aria-hidden="true"
        crossOrigin="anonymous"
        onLoad={handleBlurLoad}
        className="absolute inset-0 h-full w-full scale-125 object-cover blur-2xl"
      />

      {/* Contrast overlay */}
      <div className={`absolute inset-0 ${overlayOpacity}`} />

      {/* Content */}
      <div className="relative flex items-start gap-4 p-4 text-white">
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl shadow-lg">
          <Image
            src={artworkSrc}
            alt={podcast.collectionName}
            fill
            sizes="96px"
            className="object-cover"
            crossOrigin="anonymous"
          />
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-xl font-bold leading-tight font-libre-baskerville">
            {podcast.collectionName}
          </h1>
          <p className="mt-1 text-sm text-white/70">{podcast.artistName}</p>
          {podcast.primaryGenreName && (
            <span className="mt-2 inline-block rounded-full bg-white/20 px-2.5 py-0.5 text-xs text-white">
              {podcast.primaryGenreName}
            </span>
          )}
        </div>

        {/* Chevron toggle — only if there's expandable content */}
        {hasDetails && (
          <motion.button
            onClick={() => setIsExpanded((v) => !v)}
            animate={{ rotate: isExpanded ? 0 : 180 }}
            transition={springSpec}
            className="shrink-0 flex items-center justify-center h-8 w-8 rounded-full text-white/60 hover:text-white hover:bg-white/10 transition-colors"
            aria-label={isExpanded ? "Réduire" : "Voir la description"}
            aria-expanded={isExpanded}
          >
            <ChevronUp className="h-4 w-4" />
          </motion.button>
        )}
      </div>

      {/* Expandable description */}
      <AnimatePresence initial={false}>
        {isExpanded && hasDetails && (
          <motion.div
            key="details"
            initial={{ height: 0 }}
            animate={{ height: "auto" }}
            exit={{ height: 0 }}
            transition={springSpec}
            className="overflow-hidden relative"
          >
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={springSpec}
              className="px-4 pb-4 space-y-2"
            >
              {podcast.description && (
                <p className="text-sm text-white/70 leading-relaxed line-clamp-4">
                  {podcast.description}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              {podcast.trackCount !== undefined && (
                <span className="text-xs text-white/60">
                  {podcast.trackCount} épisode{podcast.trackCount !== 1 ? "s" : ""}
                </span>
              )}
              {podcast.releaseDate && (
                <span className="text-xs text-white/60">
                  Mis à jour{" "}
                  {new Date(podcast.releaseDate).toLocaleDateString("fr-FR", {
                    month: "long",
                    year: "numeric",
                  })}
                </span>
              )}
              {podcast.contentAdvisoryRating === "explicit" && (
                <span className="text-xs text-white/50 rounded px-1.5 py-0.5 border border-white/20">
                  Explicite
                </span>
              )}
              {podcast.genres && podcast.genres.length > 1 && (
                <span className="text-xs text-white/50">
                  {podcast.genres.slice(1).join(" · ")}
                </span>
              )}
              {podcast.feedUrl && (
                <a
                  href={podcast.feedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-white/40 hover:text-white/70 transition-colors underline underline-offset-2"
                >
                  RSS
                </a>
              )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

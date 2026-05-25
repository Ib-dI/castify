"use client"

import { Button } from "@/components/ui/button"
import {
  InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput,
} from "@/components/ui/input-group"
import {
  Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import type { Podcast } from "@/lib/getPodcast"
import { AnimatePresence, motion } from "framer-motion"
import { Clock, Loader2, Search, SlidersHorizontal, X } from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"
import { Suspense, useEffect, useId, useRef, useState, useTransition } from "react"

const STORAGE_KEY   = "castify-country"
const HISTORY_KEY   = "castify-search-history"
const MAX_QUERY_LEN = 200
const COUNTER_WARN  = 160
const MAX_HISTORY   = 8
const MAX_SUGGEST   = 6
const DEBOUNCE_MS   = 300

// ─── helpers ────────────────────────────────────────────────────────────────

function getStoredCountry() {
  try { return localStorage.getItem(STORAGE_KEY) } catch { return null }
}
function loadHistory(): string[] {
  try { return JSON.parse(localStorage.getItem(HISTORY_KEY) ?? "[]") } catch { return [] }
}
function saveHistory(h: string[]) {
  try { localStorage.setItem(HISTORY_KEY, JSON.stringify(h)) } catch {}
}

async function fetchSuggestions(term: string, country: string): Promise<Podcast[]> {
  const url = new URL("https://itunes.apple.com/search")
  url.searchParams.set("term", term)
  url.searchParams.set("media", "podcast")
  url.searchParams.set("country", country)
  url.searchParams.set("limit", String(MAX_SUGGEST))
  try {
    const res = await fetch(url.toString())
    if (!res.ok) return []
    const { results } = await res.json()
    return results as Podcast[]
  } catch { return [] }
}

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(t)
  }, [value, delay])
  return debounced
}

// ─── component ──────────────────────────────────────────────────────────────

function SearchBarInner() {
  const searchParams = useSearchParams()
  const router       = useRouter()
  const inputId      = useId()
  const listboxId    = useId()

  const qParam       = searchParams.get("q") ?? ""
  const countryFromUrl = searchParams.get("country")

  const [term,        setTerm]        = useState(qParam)
  const [country,     setCountry]     = useState(() => countryFromUrl ?? getStoredCountry() ?? "FR")
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [emptyError,  setEmptyError]  = useState(false)
  const [isPending,   startTransition] = useTransition()
  const [prevParams,  setPrevParams]  = useState(searchParams)

  const [isFocused,       setIsFocused]       = useState(false)
  const [activeIndex,     setActiveIndex]     = useState(-1)
  const [history,         setHistory]         = useState<string[]>(() => loadHistory())
  const [_suggestions,    setSuggestions]     = useState<Podcast[]>([])
  const [_loadingSuggest, setLoadingSuggest]  = useState(false)

  const containerRef = useRef<HTMLDivElement>(null)
  const debouncedTerm = useDebounce(term, DEBOUNCE_MS)

  // sync URL → state
  if (searchParams !== prevParams) {
    setPrevParams(searchParams)
    setTerm(qParam)
    setActiveIndex(-1)
    if (countryFromUrl) setCountry(countryFromUrl)
  }

  // fetch suggestions — no synchronous setState: derive empty case from debouncedTerm
  useEffect(() => {
    const q = debouncedTerm.trim()
    if (!q) return

    let cancelled = false
    const startLoading = window.setTimeout(() => {
      if (!cancelled) setLoadingSuggest(true)
    }, 0)

    fetchSuggestions(q, country).then((res) => {
      if (!cancelled) {
        setSuggestions(res)
        setLoadingSuggest(false)
      }
    })

    return () => {
      cancelled = true
      window.clearTimeout(startLoading)
    }
  }, [debouncedTerm, country])

  // close on outside click
  useEffect(() => {
    function onPointer(e: PointerEvent) {
      if (!containerRef.current?.contains(e.target as Node)) setIsFocused(false)
    }
    document.addEventListener("pointerdown", onPointer)
    return () => document.removeEventListener("pointerdown", onPointer)
  }, [])

  // ── derived ────────────────────────────────────────────────────────────────

  const trimmed       = term.trim()
  const isHistory     = trimmed === ""
  // Derive: stale suggestions/loading are invisible when input is empty
  const suggestions   = debouncedTerm.trim() ? _suggestions : []
  const loadingSuggest = debouncedTerm.trim() ? _loadingSuggest : false
  const panelItems    = isHistory ? history : suggestions
  const showPanel     = isFocused && (isHistory ? history.length > 0 : suggestions.length > 0 || loadingSuggest)

  // ── actions ────────────────────────────────────────────────────────────────

  function addToHistory(q: string) {
    const next = [q, ...history.filter((h) => h !== q)].slice(0, MAX_HISTORY)
    setHistory(next)
    saveHistory(next)
  }

  function removeFromHistory(q: string) {
    const next = history.filter((h) => h !== q)
    setHistory(next)
    saveHistory(next)
  }

  function navigateSearch(q: string) {
    const t = q.trim()
    if (!t) return
    addToHistory(t)
    setIsFocused(false)
    startTransition(() => router.push(`/search?q=${encodeURIComponent(t)}&country=${country}`))
  }

  function navigatePodcast(podcast: Podcast) {
    setIsFocused(false)
    startTransition(() => router.push(`/podcast/${podcast.collectionId}`))
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (activeIndex >= 0) {
      if (isHistory) { navigateSearch(history[activeIndex]); return }
      if (suggestions[activeIndex]) { navigatePodcast(suggestions[activeIndex]); return }
    }
    if (!trimmed) {
      setEmptyError(true)
      document.getElementById(inputId)?.focus()
      return
    }
    navigateSearch(trimmed)
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (!showPanel) return
    if (e.key === "ArrowDown") {
      e.preventDefault()
      setActiveIndex((i) => Math.min(i + 1, panelItems.length - 1))
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setActiveIndex((i) => Math.max(i - 1, -1))
    } else if (e.key === "Escape") {
      setIsFocused(false)
      setActiveIndex(-1)
    }
  }

  function handleCountryChange(value: string) {
    setCountry(value)
    try { localStorage.setItem(STORAGE_KEY, value) } catch {}
  }

  function handleTermChange(e: React.ChangeEvent<HTMLInputElement>) {
    setTerm(e.target.value)
    setActiveIndex(-1)
    if (emptyError) setEmptyError(false)
  }

  function handleClear() {
    setTerm("")
    setActiveIndex(-1)
    setEmptyError(false)
    document.getElementById(inputId)?.focus()
  }

  // ── render ─────────────────────────────────────────────────────────────────

  return (
    <div ref={containerRef} className="relative">
      <form
        onSubmit={handleSubmit}
        role="search"
        aria-label="Recherche de podcasts"
        className="flex flex-col gap-2"
      >
        {/* Primary row */}
        <div className="flex gap-2">
          <div className="flex-1">
            <label htmlFor={inputId} className="sr-only">Rechercher un podcast</label>
            <InputGroup className="h-9">
              <InputGroupAddon align="inline-start">
                {isPending || (loadingSuggest && isFocused && !!trimmed)
                  ? <Loader2 className="h-4 w-4 animate-spin" />
                  : <Search className="h-4 w-4" />
                }
              </InputGroupAddon>
              <InputGroupInput
                id={inputId}
                value={term}
                onChange={handleTermChange}
                onFocus={() => {
                  setIsFocused(true)
                  setActiveIndex(-1)
                }}
                onKeyDown={handleKeyDown}
                placeholder="Rechercher un podcast…"
                maxLength={MAX_QUERY_LEN}
                aria-invalid={emptyError}
                role="combobox"
                aria-autocomplete="list"
                aria-expanded={showPanel}
                aria-controls={showPanel ? listboxId : undefined}
                aria-activedescendant={activeIndex >= 0 ? `${listboxId}-opt-${activeIndex}` : undefined}
                aria-describedby={
                  emptyError ? "search-error"
                  : term.length >= COUNTER_WARN ? "search-counter"
                  : undefined
                }
                disabled={isPending}
              />
              {term.length > 0 && (
                <InputGroupAddon align="inline-end">
                  <InputGroupButton
                    type="button"
                    onClick={handleClear}
                    aria-label="Effacer la recherche"
                    size="icon-sm"
                  >
                    <X className="h-4 w-4" />
                  </InputGroupButton>
                </InputGroupAddon>
              )}
            </InputGroup>
          </div>

          <Button
            type="button" variant="ghost" size="icon"
            onClick={() => setShowAdvanced((v) => !v)}
            aria-label="Options de recherche"
            aria-expanded={showAdvanced}
            disabled={isPending}
            className={showAdvanced ? "text-foreground" : "text-muted-foreground"}
          >
            <SlidersHorizontal className="h-4 w-4" />
          </Button>

          <Button type="submit" aria-label="Lancer la recherche" disabled={isPending}>
            <Search className="h-4 w-4" />
            <span className="sr-only">Rechercher</span>
          </Button>
        </div>

        {/* Error */}
        {emptyError && (
          <p id="search-error" role="alert" className="text-sm text-destructive px-1">
            Saisissez un terme pour lancer la recherche.
          </p>
        )}

        {/* Counter */}
        {!emptyError && term.length >= COUNTER_WARN && (
          <p
            id="search-counter"
            aria-live="polite"
            className={`text-xs px-1 tabular-nums ${
              term.length >= MAX_QUERY_LEN ? "text-destructive" : "text-muted-foreground"
            }`}
          >
            {term.length}/{MAX_QUERY_LEN}
          </p>
        )}

        {/* Advanced options */}
        <AnimatePresence initial={false}>
          {showAdvanced && (
            <motion.div
              key="advanced"
              initial={{ height: 0 }}
              animate={{ height: "auto" }}
              exit={{ height: 0 }}
              transition={{ type: "spring", stiffness: 200, damping: 22 }}
              className="overflow-hidden"
            >
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ type: "spring", stiffness: 200, damping: 22 }}
                className="flex items-center gap-2 px-1"
              >
                <span className="text-xs text-muted-foreground shrink-0">Marché iTunes</span>
                <Select value={country} onValueChange={handleCountryChange}>
                  <SelectTrigger className="min-w-36 w-auto">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="FR">🇫🇷 France</SelectItem>
                      <SelectItem value="US">🇺🇸 États-Unis</SelectItem>
                      <SelectItem value="CA">🇨🇦 Canada</SelectItem>
                      <SelectItem value="GB">🇬🇧 UK</SelectItem>
                      <SelectItem value="JP">🇯🇵 Japon</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </form>

      {/* ── Dropdown panel ──────────────────────────────────────────────────── */}
      <AnimatePresence>
        {showPanel && (
          <motion.div
            key="panel"
            id={listboxId}
            role="listbox"
            aria-label={isHistory ? "Recherches récentes" : "Suggestions"}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ type: "spring", stiffness: 300, damping: 28 }}
            className="absolute left-0 right-0 top-full z-50 mt-1.5 overflow-hidden rounded-xl border border-border bg-popover shadow-lg"
          >
            {isHistory ? (
              <>
                <p className="px-3 pt-2.5 pb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Récents
                </p>
                {history.map((q, i) => (
                  <div
                    key={q}
                    id={`${listboxId}-opt-${i}`}
                    role="option"
                    aria-selected={activeIndex === i}
                    className={`group flex cursor-pointer items-center gap-3 px-3 py-2 transition-colors ${
                      activeIndex === i ? "bg-accent" : "hover:bg-accent"
                    }`}
                    onPointerDown={(e) => { e.preventDefault(); navigateSearch(q) }}
                  >
                    <Clock className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                    <span className="flex-1 truncate text-sm">{q}</span>
                    <button
                      type="button"
                      aria-label={`Supprimer "${q}"`}
                      onPointerDown={(e) => { e.stopPropagation(); removeFromHistory(q) }}
                      className="shrink-0 text-muted-foreground opacity-0 transition-opacity hover:text-foreground group-hover:opacity-100"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </>
            ) : (
              suggestions.map((podcast, i) => {
                const artwork = podcast.artworkUrl600 ?? podcast.artworkUrl100
                return (
                  <div
                    key={podcast.collectionId}
                    id={`${listboxId}-opt-${i}`}
                    role="option"
                    aria-selected={activeIndex === i}
                    className={`flex cursor-pointer items-center gap-3 px-3 py-2 transition-colors ${
                      activeIndex === i ? "bg-accent" : "hover:bg-accent"
                    }`}
                    onPointerDown={(e) => { e.preventDefault(); navigatePodcast(podcast) }}
                  >
                    { }
                    {artwork && (
                      <img
                        src={artwork}
                        alt=""
                        aria-hidden="true"
                        className="h-9 w-9 shrink-0 rounded-lg object-cover"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{podcast.collectionName}</p>
                      <p className="truncate text-xs text-muted-foreground">{podcast.artistName}</p>
                    </div>
                  </div>
                )
              })
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function SearchBar() {
  return (
    <Suspense fallback={<div className="h-10 animate-pulse rounded-md bg-muted" />}>
      <SearchBarInner />
    </Suspense>
  )
}

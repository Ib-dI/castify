"use client"

import { useState, Suspense, useId, useTransition } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"
import { Search, X, SlidersHorizontal, Loader2 } from "lucide-react"

const STORAGE_KEY = "castify-country"
const MAX_QUERY_LENGTH = 200
const COUNTER_WARN_AT = 160

function getStoredCountry(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

function SearchBarInner() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const inputId = useId()

  const qParam = searchParams.get("q") ?? ""
  const countryFromUrl = searchParams.get("country")

  const [term, setTerm] = useState(qParam)
  const [country, setCountry] = useState(
    () => countryFromUrl ?? getStoredCountry() ?? "FR"
  )
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [emptyError, setEmptyError] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [prevSearchParams, setPrevSearchParams] = useState(searchParams)

  if (searchParams !== prevSearchParams) {
    setPrevSearchParams(searchParams)
    setTerm(qParam)
    if (countryFromUrl) {
      setCountry(countryFromUrl)
    }
  }

  function handleCountryChange(value: string) {
    setCountry(value)
    try {
      localStorage.setItem(STORAGE_KEY, value)
    } catch {
      // ignore (private browsing)
    }
  }

  function handleTermChange(e: React.ChangeEvent<HTMLInputElement>) {
    setTerm(e.target.value)
    if (emptyError) setEmptyError(false)
  }

  function handleClear() {
    setTerm("")
    setEmptyError(false)
    document.getElementById(inputId)?.focus()
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const q = term.trim()
    if (!q) {
      setEmptyError(true)
      document.getElementById(inputId)?.focus()
      return
    }
    startTransition(() => {
      router.push(`/search?q=${encodeURIComponent(q)}&country=${country}`)
    })
  }

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      aria-label="Recherche de podcasts"
      className="flex flex-col gap-2"
    >
      {/* Primary row: input + submit */}
      <div className="flex gap-2">
        <div className="flex-1">
          <label htmlFor={inputId} className="sr-only">
            Rechercher un podcast
          </label>
          <InputGroup className="h-9">
            <InputGroupAddon align="inline-start">
              {isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Search />
              )}
            </InputGroupAddon>
            <InputGroupInput
              id={inputId}
              value={term}
              onChange={handleTermChange}
              placeholder="Rechercher un podcast…"
              maxLength={MAX_QUERY_LENGTH}
              aria-invalid={emptyError}
              aria-describedby={
                emptyError
                  ? "search-error"
                  : term.length >= COUNTER_WARN_AT
                    ? "search-counter"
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
          type="button"
          variant="ghost"
          size="icon"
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

      {/* Inline error */}
      {emptyError && (
        <p id="search-error" role="alert" className="text-sm text-destructive px-1">
          Saisissez un terme pour lancer la recherche.
        </p>
      )}

      {/* Character counter — only appears near the limit */}
      {!emptyError && term.length >= COUNTER_WARN_AT && (
        <p
          id="search-counter"
          aria-live="polite"
          className={`text-xs px-1 tabular-nums ${
            term.length >= MAX_QUERY_LENGTH ? "text-destructive" : "text-muted-foreground"
          }`}
        >
          {term.length}/{MAX_QUERY_LENGTH}
        </p>
      )}

      {/* Advanced options: country selector */}
      {showAdvanced && (
        <div className="flex items-center gap-2 px-1">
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
        </div>
      )}
    </form>
  )
}

export function SearchBar() {
  return (
    <Suspense fallback={<div className="h-10 animate-pulse rounded-md bg-muted" />}>
      <SearchBarInner />
    </Suspense>
  )
}

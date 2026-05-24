"use client"

import { useState, Suspense } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Search } from "lucide-react"

function SearchBarInner() {
  const searchParams = useSearchParams()
  const router = useRouter()

  const qParam = searchParams.get("q") ?? ""
  const countryParam = searchParams.get("country") ?? "FR"

  const [term, setTerm] = useState(qParam)
  const [country, setCountry] = useState(countryParam)
  const [prevSearchParams, setPrevSearchParams] = useState(searchParams)

  if (searchParams !== prevSearchParams) {
    setPrevSearchParams(searchParams)
    setTerm(qParam)
    setCountry(countryParam)
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const q = term.trim()
    if (!q) return
    router.push(`/search?q=${encodeURIComponent(q)}&country=${country}`)
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2 flex-col sm:flex-row">
      <Input
        value={term}
        onChange={(e) => setTerm(e.target.value)}
        placeholder="Rechercher un podcast…"
        className="flex-1"
      />
      <div className="flex">
        <Select value={country} onValueChange={setCountry}>
          <SelectTrigger className="w-36">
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
        <Button type="submit">
          <Search className="h-4 w-4" />
          <span className="sr-only">Rechercher</span>
        </Button>
      </div>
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

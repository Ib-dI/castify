"use client"

import { useState, useEffect, Suspense } from "react"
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
  const [term, setTerm] = useState("")
  const [country, setCountry] = useState("FR")

  useEffect(() => {
    setTerm(searchParams.get("q") ?? "")
    setCountry(searchParams.get("country") ?? "FR")
  }, [searchParams])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const q = term.trim()
    if (!q) return
    router.push(`/search?q=${encodeURIComponent(q)}&country=${country}`)
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <Input
        value={term}
        onChange={(e) => setTerm(e.target.value)}
        placeholder="Rechercher un podcast…"
        className="flex-1"
      />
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

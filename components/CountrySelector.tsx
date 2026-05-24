"use client"

import { useRouter } from "next/navigation"
import { useTransition } from "react"
import { Loader2 } from "lucide-react"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const COUNTRIES = [
  { value: "FR", label: "🇫🇷 France" },
  { value: "US", label: "🇺🇸 États-Unis" },
  { value: "CA", label: "🇨🇦 Canada" },
  { value: "GB", label: "🇬🇧 UK" },
  { value: "JP", label: "🇯🇵 Japon" },
]

interface CountrySelectorProps {
  country: string
}

export function CountrySelector({ country }: CountrySelectorProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-muted-foreground">Région</span>
      <div className="relative">
        <Select
          value={country}
          disabled={isPending}
          onValueChange={(v) => {
            try {
              localStorage.setItem("castify-country", v)
              document.cookie = `castify-country=${v}; path=/; max-age=31536000; SameSite=Lax`
            } catch {}
            startTransition(() => router.push(`/?country=${v}`))
          }}
        >
          <SelectTrigger className="min-w-40 w-auto">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {COUNTRIES.map((c) => (
                <SelectItem key={c.value} value={c.value}>
                  {c.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        {isPending && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-md bg-background/60">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />
          </div>
        )}
      </div>
    </div>
  )
}

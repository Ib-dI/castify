"use client"

import { useRouter } from "next/navigation"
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
  { value: "GB", label: "🇬🇧 Royaume-Uni" },
  { value: "JP", label: "🇯🇵 Japon" },
]

interface CountrySelectorProps {
  country: string
}

export function CountrySelector({ country }: CountrySelectorProps) {
  const router = useRouter()

  return (
    <Select value={country} onValueChange={(v) => router.push(`/?country=${v}`)}>
      <SelectTrigger className="w-auto min-w-36 h-8 text-xs">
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
  )
}

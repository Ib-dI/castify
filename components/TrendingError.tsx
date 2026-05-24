"use client"

import { useRouter } from "next/navigation"
import { RefreshCcw } from "lucide-react"
import { Button } from "@/components/ui/button"

export function TrendingError() {
  const router = useRouter()
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-border bg-muted/50 py-16 text-center">
      <p className="text-sm text-muted-foreground">
        Impossible de charger les tendances.
      </p>
      <Button variant="outline" size="sm" onClick={() => router.refresh()}>
        <RefreshCcw className="h-3.5 w-3.5" />
        Réessayer
      </Button>
    </div>
  )
}

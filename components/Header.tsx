"use client"

import Link from "next/link"
import { useState } from "react"
import { Menu, X } from "lucide-react"
import { ThemeToggle } from "./ThemeToggle"
import { Button } from "./ui/button"

const Header = () => {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <>
      {/* N5 Floating pill — content-sized, top-centred, blur+saturate backdrop */}
      <header
        className="fixed top-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-2xl"
        style={{ isolation: "isolate" }}
      >
        <div
          className="
            flex items-center justify-between gap-4
            rounded-full px-4 py-2.5
            backdrop-blur-md saturate-150
          "
          style={{
            background: "var(--hm-nav-bg)",
            border: "1px solid var(--hm-nav-border)",
            boxShadow: "var(--hm-nav-shadow)",
          }}
        >
          {/* Wordmark — Berkeley Mono outlier slot 1 */}
          <Link
            href="/"
            className="shrink-0 text-sm font-semibold tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--hm-focus)] rounded-sm"
            style={{ fontFamily: "var(--hm-font-outlier)" }}
          >
            Castify
          </Link>

          {/* Desktop actions */}
          <nav className="hidden sm:flex items-center gap-2" aria-label="Navigation principale">
            <ThemeToggle />
            <Button
              variant="ghost"
              size="sm"
              className="rounded-full text-xs h-7 px-3 font-medium"
              asChild
            >
              <Link href="/search">Rechercher</Link>
            </Button>
            <Button
              size="sm"
              className="rounded-full text-xs h-7 px-4 font-medium"
              style={{
                background: "var(--hm-accent)",
                color: "var(--hm-on-accent)",
              }}
            >
              Connexion
            </Button>
          </nav>

          {/* Mobile: theme toggle + hamburger */}
          <div className="flex sm:hidden items-center gap-1">
            <ThemeToggle />
            <button
              type="button"
              aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
              className="
                inline-flex items-center justify-center
                w-8 h-8 rounded-full
                text-[var(--hm-ink-muted)] hover:text-[var(--hm-ink)]
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--hm-focus)]
                transition-colors
              "
              style={{ transitionDuration: "var(--hm-dur-micro)" }}
            >
              {menuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
            </button>
          </div>
        </div>

        {/* Mobile sheet */}
        {menuOpen && (
          <div
            className="mt-2 rounded-2xl overflow-hidden backdrop-blur-md saturate-150"
            style={{
              background: "var(--hm-nav-bg)",
              border: "1px solid var(--hm-nav-border)",
              boxShadow: "var(--hm-nav-shadow)",
            }}
          >
            <nav className="flex flex-col p-2 gap-1" aria-label="Menu mobile">
              <Link
                href="/search"
                className="rounded-xl px-4 py-2.5 text-sm font-medium hover:bg-[var(--hm-paper-2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--hm-focus)] transition-colors"
                style={{ transitionDuration: "var(--hm-dur-micro)" }}
                onClick={() => setMenuOpen(false)}
              >
                Rechercher
              </Link>
              <div className="h-px my-1 bg-[var(--hm-rule)]" />
              <button
                className="rounded-xl px-4 py-2.5 text-sm font-medium text-left hover:bg-[var(--hm-paper-2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--hm-focus)] transition-colors"
                style={{ transitionDuration: "var(--hm-dur-micro)" }}
              >
                Connexion
              </button>
              <button
                className="
                  rounded-xl px-4 py-2.5 text-sm font-medium text-left
                  hover:opacity-90
                  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--hm-focus)]
                  transition-opacity
                "
                style={{
                  background: "var(--hm-accent)",
                  color: "var(--hm-on-accent)",
                  transitionDuration: "var(--hm-dur-micro)",
                }}
              >
                Inscription
              </button>
            </nav>
          </div>
        )}
      </header>
    </>
  )
}

export default Header

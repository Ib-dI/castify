import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import "./globals.css"
import { ThemeProvider } from "@/components/ThemeProvider"
import { PlayerProvider } from "@/components/PlayerProvider"
import { PlayerArea } from "@/components/PlayerArea"
import Header from "@/components/Header"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: "Castify",
  description: "Castify est une plateforme pour écouter des podcasts",
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      suppressHydrationWarning
      lang="fr"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-screen bg-background font-sans text-sm">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <PlayerProvider>
            <Header />
            <main className="mx-auto max-w-225 px-4 pt-20 pb-28">
              {children}
            </main>
            <PlayerArea />
          </PlayerProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}

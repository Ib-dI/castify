import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import "./globals.css"
import { PlayerProvider } from "@/components/PlayerProvider"
import { AudioPlayer } from "@/components/AudioPlayer"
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
      <body className="mx-auto flex min-h-screen max-w-225 flex-col bg-background font-sans text-sm">
        <PlayerProvider>
          <Header />
          <main className="flex-1 p-4 pb-24">
            {children}
          </main>
          <AudioPlayer />
        </PlayerProvider>
      </body>
    </html>
  )
}

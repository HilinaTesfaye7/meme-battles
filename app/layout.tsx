import type React from "react"
import type { Metadata } from "next"
import { Inter, JetBrains_Mono } from "next/font/google"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Home, Trophy, Target, User, Zap, Plus } from "lucide-react"
import "./globals.css"
import { Toaster } from "react-hot-toast"
import { Suspense } from "react"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export const metadata: Metadata = {
  title: "Meme Battles",
  description: "The ultimate meme battle platform",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable} antialiased`}>
      <body>
        <Suspense fallback={<div>Loading...</div>}>
          <nav className="bg-black/20 backdrop-blur-sm border-b border-white/10 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4">
              <div className="flex items-center justify-between h-16">
                <Link href="/" className="text-white font-bold text-xl">
                  Meme Battles
                </Link>

                <div className="hidden md:flex items-center space-x-4">
                  <Button variant="ghost" size="sm" asChild className="text-white hover:bg-white/10">
                    <Link href="/dashboard">
                      <Home className="w-4 h-4 mr-2" />
                      Dashboard
                    </Link>
                  </Button>
                  <Button variant="ghost" size="sm" asChild className="text-white hover:bg-white/10">
                    <Link href="/create">
                      <Plus className="w-4 h-4 mr-2" />
                      Create
                    </Link>
                  </Button>
                  <Button variant="ghost" size="sm" asChild className="text-white hover:bg-white/10">
                    <Link href="/challenges">
                      <Target className="w-4 h-4 mr-2" />
                      Challenges
                    </Link>
                  </Button>
                  <Button variant="ghost" size="sm" asChild className="text-white hover:bg-white/10">
                    <Link href="/battle">
                      <Zap className="w-4 h-4 mr-2" />
                      Battle
                    </Link>
                  </Button>
                  <Button variant="ghost" size="sm" asChild className="text-white hover:bg-white/10">
                    <Link href="/leaderboard">
                      <Trophy className="w-4 h-4 mr-2" />
                      Leaderboard
                    </Link>
                  </Button>
                  <Button variant="ghost" size="sm" asChild className="text-white hover:bg-white/10">
                    <Link href="/profile">
                      <User className="w-4 h-4 mr-2" />
                      Profile
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </nav>
        </Suspense>
        {children}
        <Toaster />
      </body>
    </html>
  )
}

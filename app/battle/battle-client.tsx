"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Zap } from "lucide-react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"

interface Meme {
  id: string
  title: string
  image_url: string
  vote_count: number
  user_id: string
  profiles: {
    username: string
    display_name: string
  }
}

export function BattleClient() {
  const [meme1, setMeme1] = useState<Meme | null>(null)
  const [meme2, setMeme2] = useState<Meme | null>(null)
  const [loading, setLoading] = useState(true)
  const [voting, setVoting] = useState(false)
  const [battleCount, setBattleCount] = useState(0)
  const router = useRouter()

  useEffect(() => {
    loadBattle()
  }, [])

  const loadBattle = async () => {
    setLoading(true)
    try {
      const supabase = createClient()

      // Get two random memes for battle
      const { data, error } = await supabase
        .from("memes")
        .select(
          `
          id,
          title,
          image_url,
          vote_count,
          user_id,
          profiles:user_id (
            username,
            display_name
          )
        `,
        )
        .order("created_at", { ascending: false })
        .limit(20)

      if (error) throw error

      if (data && data.length >= 2) {
        // Randomly select 2 memes
        const shuffled = data.sort(() => 0.5 - Math.random())
        setMeme1(shuffled[0])
        setMeme2(shuffled[1])
      }
    } catch (error) {
      console.error("Error loading battle:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleVote = async (winnerId: string, loserId: string) => {
    if (voting) return

    setVoting(true)
    try {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        router.push("/auth/login")
        return
      }

      // Add upvote to winner
      await supabase
        .from("votes")
        .upsert({ user_id: user.id, meme_id: winnerId, vote_type: "up" }, { onConflict: "user_id,meme_id" })

      setBattleCount((prev) => prev + 1)

      // Load next battle after a short delay
      setTimeout(() => {
        loadBattle()
        setVoting(false)
      }, 1000)
    } catch (error) {
      console.error("Error voting in battle:", error)
      setVoting(false)
    }
  }

  const skipBattle = () => {
    loadBattle()
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading battle...</div>
      </div>
    )
  }

  if (!meme1 || !meme2) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center">
        <div className="text-center text-white">
          <div className="text-xl mb-4">Not enough memes for battle</div>
          <Button onClick={() => router.push("/create")}>Create More Memes</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
              Meme Battle
            </h1>
            <p className="text-white/70 mt-2">Choose the funnier meme!</p>
          </div>
          <div className="flex items-center gap-4">
            <Badge variant="outline" className="bg-transparent text-white border-white/20">
              Battles: {battleCount}
            </Badge>
            <Button variant="outline" onClick={() => router.push("/dashboard")} className="bg-transparent">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Dashboard
            </Button>
          </div>
        </div>

        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            {/* Meme 1 */}
            <Card
              className={`cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-2xl ${
                voting ? "pointer-events-none" : ""
              }`}
              onClick={() => handleVote(meme1.id, meme2.id)}
            >
              <CardContent className="p-0">
                <div className="aspect-square bg-muted">
                  <img
                    src={meme1.image_url || "/placeholder.svg"}
                    alt={meme1.title}
                    className="w-full h-full object-cover rounded-t-lg"
                  />
                </div>
                <div className="p-6 text-center space-y-4">
                  <h3 className="text-xl font-bold">{meme1.title}</h3>
                  <div className="text-sm text-muted-foreground">
                    by {meme1.profiles.display_name || meme1.profiles.username}
                  </div>
                  <div className="flex items-center justify-center gap-2 text-muted-foreground">
                    <Zap className="w-4 h-4" />
                    <span>{meme1.vote_count} votes</span>
                  </div>
                  <Button
                    className="w-full bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-black"
                    disabled={voting}
                  >
                    {voting ? "Voting..." : "Vote for This"}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* VS Divider */}
            <div className="flex items-center justify-center md:absolute md:left-1/2 md:transform md:-translate-x-1/2 md:z-10">
              <div className="bg-gradient-to-r from-yellow-400 to-orange-500 text-black font-bold text-2xl px-6 py-3 rounded-full shadow-lg">
                VS
              </div>
            </div>

            {/* Meme 2 */}
            <Card
              className={`cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-2xl ${
                voting ? "pointer-events-none" : ""
              }`}
              onClick={() => handleVote(meme2.id, meme1.id)}
            >
              <CardContent className="p-0">
                <div className="aspect-square bg-muted">
                  <img
                    src={meme2.image_url || "/placeholder.svg"}
                    alt={meme2.title}
                    className="w-full h-full object-cover rounded-t-lg"
                  />
                </div>
                <div className="p-6 text-center space-y-4">
                  <h3 className="text-xl font-bold">{meme2.title}</h3>
                  <div className="text-sm text-muted-foreground">
                    by {meme2.profiles.display_name || meme2.profiles.username}
                  </div>
                  <div className="flex items-center justify-center gap-2 text-muted-foreground">
                    <Zap className="w-4 h-4" />
                    <span>{meme2.vote_count} votes</span>
                  </div>
                  <Button
                    className="w-full bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-black"
                    disabled={voting}
                  >
                    {voting ? "Voting..." : "Vote for This"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="text-center mt-8">
            <Button variant="outline" onClick={skipBattle} disabled={voting} className="bg-transparent">
              Skip This Battle
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

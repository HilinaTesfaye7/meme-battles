"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ChevronUp, ChevronDown, Share2, Flag } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"

interface Meme {
  id: string
  title: string
  image_url: string
  vote_count: number
  score: number
  user_id: string
  challenge_id?: string
  is_featured: boolean
  created_at: string
  profiles: {
    username: string
    display_name: string
    avatar_url?: string
  }
  user_vote?: "up" | "down" | null
}

interface MemeCardProps {
  meme: Meme
  onVoteChange?: (memeId: string, newVoteCount: number) => void
  showChallenge?: boolean
}

export function MemeCard({ meme, onVoteChange, showChallenge = false }: MemeCardProps) {
  const [currentVote, setCurrentVote] = useState<"up" | "down" | null>(meme.user_vote || null)
  const [voteCount, setVoteCount] = useState(meme.vote_count)
  const [isVoting, setIsVoting] = useState(false)
  const router = useRouter()

  const handleVote = async (voteType: "up" | "down") => {
    if (isVoting) return

    setIsVoting(true)
    try {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        router.push("/auth/login")
        return
      }

      let newVoteCount = voteCount

      if (currentVote === voteType) {
        // Remove vote
        const { error } = await supabase.from("votes").delete().eq("user_id", user.id).eq("meme_id", meme.id)

        if (error) throw error

        newVoteCount = voteCount + (currentVote === "up" ? -1 : 1)
        setCurrentVote(null)
      } else {
        // Add or change vote
        const { error } = await supabase
          .from("votes")
          .upsert({ user_id: user.id, meme_id: meme.id, vote_type: voteType }, { onConflict: "user_id,meme_id" })

        if (error) throw error

        if (currentVote) {
          // Changing vote
          newVoteCount = voteCount + (voteType === "up" ? 2 : -2)
        } else {
          // New vote
          newVoteCount = voteCount + (voteType === "up" ? 1 : -1)
        }
        setCurrentVote(voteType)
      }

      setVoteCount(newVoteCount)
      onVoteChange?.(meme.id, newVoteCount)
    } catch (error) {
      console.error("Error voting:", error)
    } finally {
      setIsVoting(false)
    }
  }

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: meme.title,
          text: `Check out this hilarious meme: ${meme.title}`,
          url: window.location.origin + `/memes/${meme.id}`,
        })
      } catch (error) {
        console.log("Error sharing:", error)
      }
    } else {
      // Fallback to clipboard
      navigator.clipboard.writeText(window.location.origin + `/memes/${meme.id}`)
      // You could show a toast here
    }
  }

  const timeAgo = (date: string) => {
    const now = new Date()
    const created = new Date(date)
    const diffInHours = Math.floor((now.getTime() - created.getTime()) / (1000 * 60 * 60))

    if (diffInHours < 1) return "Just now"
    if (diffInHours < 24) return `${diffInHours}h ago`
    return `${Math.floor(diffInHours / 24)}d ago`
  }

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow">
      <CardContent className="p-0">
        {/* Meme Image */}
        <div className="aspect-square bg-muted relative group">
          <img src={meme.image_url || "/placeholder.svg"} alt={meme.title} className="w-full h-full object-cover" />
          {meme.is_featured && <Badge className="absolute top-2 left-2 bg-yellow-400 text-black">Featured</Badge>}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
            <Button variant="secondary" size="sm" onClick={handleShare}>
              <Share2 className="w-4 h-4 mr-2" />
              Share
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 space-y-3">
          <div>
            <h3 className="font-semibold text-lg leading-tight">{meme.title}</h3>
            <div className="flex items-center justify-between text-sm text-muted-foreground mt-1">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-gradient-to-r from-yellow-400 to-orange-500 flex items-center justify-center text-xs font-bold text-black">
                  {meme.profiles.display_name?.[0] || meme.profiles.username?.[0] || "?"}
                </div>
                <span>{meme.profiles.display_name || meme.profiles.username}</span>
              </div>
              <span>{timeAgo(meme.created_at)}</span>
            </div>
          </div>

          {showChallenge && meme.challenge_id && (
            <Badge variant="outline" className="text-xs">
              Challenge Entry
            </Badge>
          )}

          {/* Voting */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleVote("up")}
                disabled={isVoting}
                className={`p-2 ${
                  currentVote === "up"
                    ? "text-green-500 bg-green-500/10 hover:bg-green-500/20"
                    : "hover:text-green-500 hover:bg-green-500/10"
                }`}
              >
                <ChevronUp className="w-5 h-5" />
              </Button>
              <span className="font-semibold text-lg min-w-[3rem] text-center">{voteCount}</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleVote("down")}
                disabled={isVoting}
                className={`p-2 ${
                  currentVote === "down"
                    ? "text-red-500 bg-red-500/10 hover:bg-red-500/20"
                    : "hover:text-red-500 hover:bg-red-500/10"
                }`}
              >
                <ChevronDown className="w-5 h-5" />
              </Button>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={handleShare}>
                <Share2 className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="sm">
                <Flag className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

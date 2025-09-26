"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Trophy, Medal, Award, Crown, TrendingUp } from "lucide-react"
import { createClient } from "@/lib/supabase/client"

interface LeaderboardEntry {
  id: string
  username: string
  display_name: string
  avatar_url?: string
  total_score: number
  memes_created: number
  battles_won: number
  rank: number
}

interface LeaderboardProps {
  period?: "daily" | "weekly" | "monthly" | "all_time"
  limit?: number
  showTitle?: boolean
}

export function Leaderboard({ period = "all_time", limit = 10, showTitle = true }: LeaderboardProps) {
  const [leaders, setLeaders] = useState<LeaderboardEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [currentUser, setCurrentUser] = useState<LeaderboardEntry | null>(null)

  useEffect(() => {
    fetchLeaderboard()
  }, [period])

  const fetchLeaderboard = async () => {
    try {
      const supabase = createClient()

      // Get current user
      const {
        data: { user },
      } = await supabase.auth.getUser()

      // Fetch top users based on total score
      const { data, error } = await supabase
        .from("profiles")
        .select("id, username, display_name, avatar_url, total_score, memes_created, battles_won")
        .order("total_score", { ascending: false })
        .limit(limit)

      if (error) throw error

      const leaderboardData = (data || []).map((entry, index) => ({
        ...entry,
        rank: index + 1,
      }))

      setLeaders(leaderboardData)

      // Find current user's position if they're not in top 10
      if (user) {
        const userInTop = leaderboardData.find((entry) => entry.id === user.id)
        if (!userInTop) {
          const { data: userData, error: userError } = await supabase
            .from("profiles")
            .select("id, username, display_name, avatar_url, total_score, memes_created, battles_won")
            .eq("id", user.id)
            .single()

          if (!userError && userData) {
            // Get user's rank
            const { count } = await supabase
              .from("profiles")
              .select("*", { count: "exact", head: true })
              .gt("total_score", userData.total_score)

            setCurrentUser({
              ...userData,
              rank: (count || 0) + 1,
            })
          }
        }
      }
    } catch (error) {
      console.error("Error fetching leaderboard:", error)
    } finally {
      setLoading(false)
    }
  }

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="w-6 h-6 text-yellow-400" />
      case 2:
        return <Trophy className="w-6 h-6 text-gray-400" />
      case 3:
        return <Medal className="w-6 h-6 text-amber-600" />
      default:
        return <Award className="w-6 h-6 text-muted-foreground" />
    }
  }

  const getRankColor = (rank: number) => {
    switch (rank) {
      case 1:
        return "bg-gradient-to-r from-yellow-400 to-yellow-600"
      case 2:
        return "bg-gradient-to-r from-gray-300 to-gray-500"
      case 3:
        return "bg-gradient-to-r from-amber-400 to-amber-600"
      default:
        return "bg-muted"
    }
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center">Loading leaderboard...</div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      {showTitle && (
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Leaderboard
          </CardTitle>
        </CardHeader>
      )}
      <CardContent className="p-6">
        <div className="space-y-4">
          {leaders.map((leader) => (
            <div
              key={leader.id}
              className={`flex items-center gap-4 p-4 rounded-lg transition-colors ${
                leader.rank <= 3 ? "bg-gradient-to-r from-yellow-400/10 to-orange-500/10" : "bg-muted/50"
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${getRankColor(leader.rank)}`}
                >
                  {leader.rank <= 3 ? getRankIcon(leader.rank) : leader.rank}
                </div>
                <div className="w-10 h-10 rounded-full bg-gradient-to-r from-yellow-400 to-orange-500 flex items-center justify-center text-sm font-bold text-black">
                  {leader.display_name?.[0] || leader.username?.[0] || "?"}
                </div>
              </div>

              <div className="flex-1">
                <div className="font-semibold">{leader.display_name || leader.username}</div>
                <div className="text-sm text-muted-foreground">@{leader.username}</div>
              </div>

              <div className="text-right space-y-1">
                <div className="font-bold text-lg">{leader.total_score}</div>
                <div className="text-xs text-muted-foreground">points</div>
              </div>

              <div className="text-right space-y-1">
                <div className="text-sm font-medium">{leader.memes_created}</div>
                <div className="text-xs text-muted-foreground">memes</div>
              </div>

              <div className="text-right space-y-1">
                <div className="text-sm font-medium">{leader.battles_won}</div>
                <div className="text-xs text-muted-foreground">wins</div>
              </div>
            </div>
          ))}

          {currentUser && (
            <>
              <div className="border-t pt-4 mt-6">
                <div className="text-sm text-muted-foreground mb-2">Your Position</div>
                <div className="flex items-center gap-4 p-4 rounded-lg bg-primary/10 border-2 border-primary/20">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-sm font-bold text-primary-foreground">
                      {currentUser.rank}
                    </div>
                    <div className="w-10 h-10 rounded-full bg-gradient-to-r from-yellow-400 to-orange-500 flex items-center justify-center text-sm font-bold text-black">
                      {currentUser.display_name?.[0] || currentUser.username?.[0] || "?"}
                    </div>
                  </div>

                  <div className="flex-1">
                    <div className="font-semibold">{currentUser.display_name || currentUser.username}</div>
                    <div className="text-sm text-muted-foreground">@{currentUser.username}</div>
                  </div>

                  <div className="text-right space-y-1">
                    <div className="font-bold text-lg">{currentUser.total_score}</div>
                    <div className="text-xs text-muted-foreground">points</div>
                  </div>

                  <div className="text-right space-y-1">
                    <div className="text-sm font-medium">{currentUser.memes_created}</div>
                    <div className="text-xs text-muted-foreground">memes</div>
                  </div>

                  <div className="text-right space-y-1">
                    <div className="text-sm font-medium">{currentUser.battles_won}</div>
                    <div className="text-xs text-muted-foreground">wins</div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

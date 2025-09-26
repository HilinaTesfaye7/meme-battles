"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Trophy, Medal, Crown, TrendingUp, ArrowLeft, Users, Target, Zap } from "lucide-react"
import { useRouter } from "next/navigation"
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

interface Stats {
  totalUsers: number
  totalMemes: number
  totalVotes: number
  activeChallenges: number
}

export function LeaderboardClient() {
  const [allTimeLeaders, setAllTimeLeaders] = useState<LeaderboardEntry[]>([])
  const [weeklyLeaders, setWeeklyLeaders] = useState<LeaderboardEntry[]>([])
  const [monthlyLeaders, setMonthlyLeaders] = useState<LeaderboardEntry[]>([])
  const [stats, setStats] = useState<Stats>({ totalUsers: 0, totalMemes: 0, totalVotes: 0, activeChallenges: 0 })
  const [loading, setLoading] = useState(true)
  const [currentUser, setCurrentUser] = useState<LeaderboardEntry | null>(null)
  const router = useRouter()

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const supabase = createClient()

      // Get current user
      const {
        data: { user },
      } = await supabase.auth.getUser()

      // Fetch all-time leaderboard
      const { data: allTimeData, error: allTimeError } = await supabase
        .from("profiles")
        .select("id, username, display_name, avatar_url, total_score, memes_created, battles_won")
        .order("total_score", { ascending: false })
        .limit(50)

      if (allTimeError) throw allTimeError

      const allTimeLeaderboard = (allTimeData || []).map((entry, index) => ({
        ...entry,
        rank: index + 1,
      }))

      setAllTimeLeaders(allTimeLeaderboard)

      // For now, use the same data for weekly and monthly (in a real app, you'd filter by date)
      setWeeklyLeaders(allTimeLeaderboard.slice(0, 20))
      setMonthlyLeaders(allTimeLeaderboard.slice(0, 30))

      // Find current user's position
      if (user) {
        const userInLeaderboard = allTimeLeaderboard.find((entry) => entry.id === user.id)
        if (userInLeaderboard) {
          setCurrentUser(userInLeaderboard)
        } else {
          // User not in top 50, fetch their data
          const { data: userData, error: userError } = await supabase
            .from("profiles")
            .select("id, username, display_name, avatar_url, total_score, memes_created, battles_won")
            .eq("id", user.id)
            .single()

          if (!userError && userData) {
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

      // Fetch platform stats
      const [{ count: totalUsers }, { count: totalMemes }, { count: totalVotes }, { count: activeChallenges }] =
        await Promise.all([
          supabase.from("profiles").select("*", { count: "exact", head: true }),
          supabase.from("memes").select("*", { count: "exact", head: true }),
          supabase.from("votes").select("*", { count: "exact", head: true }),
          supabase.from("daily_challenges").select("*", { count: "exact", head: true }).eq("is_active", true),
        ])

      setStats({
        totalUsers: totalUsers || 0,
        totalMemes: totalMemes || 0,
        totalVotes: totalVotes || 0,
        activeChallenges: activeChallenges || 0,
      })
    } catch (error) {
      console.error("Error fetching leaderboard data:", error)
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
        return null
    }
  }

  const getRankColor = (rank: number) => {
    switch (rank) {
      case 1:
        return "bg-gradient-to-r from-yellow-400 to-yellow-600 text-black"
      case 2:
        return "bg-gradient-to-r from-gray-300 to-gray-500 text-black"
      case 3:
        return "bg-gradient-to-r from-amber-400 to-amber-600 text-black"
      default:
        return "bg-muted text-foreground"
    }
  }

  const renderLeaderboard = (leaders: LeaderboardEntry[]) => (
    <div className="space-y-4">
      {leaders.map((leader) => (
        <div
          key={leader.id}
          className={`flex items-center gap-4 p-4 rounded-lg transition-colors ${
            leader.rank <= 3
              ? "bg-gradient-to-r from-yellow-400/10 to-orange-500/10 border border-yellow-400/20"
              : "bg-card/50"
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${getRankColor(leader.rank)}`}
            >
              {leader.rank <= 3 && getRankIcon(leader.rank) ? getRankIcon(leader.rank) : leader.rank}
            </div>
            <div className="w-12 h-12 rounded-full bg-gradient-to-r from-yellow-400 to-orange-500 flex items-center justify-center text-lg font-bold text-black">
              {leader.display_name?.[0] || leader.username?.[0] || "?"}
            </div>
          </div>

          <div className="flex-1">
            <div className="font-semibold text-lg">{leader.display_name || leader.username}</div>
            <div className="text-sm text-muted-foreground">@{leader.username}</div>
          </div>

          <div className="grid grid-cols-3 gap-6 text-center">
            <div>
              <div className="font-bold text-xl text-yellow-400">{leader.total_score}</div>
              <div className="text-xs text-muted-foreground">Points</div>
            </div>
            <div>
              <div className="font-bold text-lg">{leader.memes_created}</div>
              <div className="text-xs text-muted-foreground">Memes</div>
            </div>
            <div>
              <div className="font-bold text-lg">{leader.battles_won}</div>
              <div className="text-xs text-muted-foreground">Wins</div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading leaderboards...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
            Leaderboards
          </h1>
          <Button variant="outline" onClick={() => router.push("/dashboard")} className="bg-transparent">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Dashboard
          </Button>
        </div>

        {/* Platform Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card className="bg-card/20 backdrop-blur border-white/10">
            <CardContent className="p-4 text-center">
              <Users className="w-8 h-8 mx-auto mb-2 text-blue-400" />
              <div className="text-2xl font-bold text-white">{stats.totalUsers}</div>
              <div className="text-sm text-white/70">Warriors</div>
            </CardContent>
          </Card>
          <Card className="bg-card/20 backdrop-blur border-white/10">
            <CardContent className="p-4 text-center">
              <Target className="w-8 h-8 mx-auto mb-2 text-green-400" />
              <div className="text-2xl font-bold text-white">{stats.totalMemes}</div>
              <div className="text-sm text-white/70">Memes</div>
            </CardContent>
          </Card>
          <Card className="bg-card/20 backdrop-blur border-white/10">
            <CardContent className="p-4 text-center">
              <Zap className="w-8 h-8 mx-auto mb-2 text-yellow-400" />
              <div className="text-2xl font-bold text-white">{stats.totalVotes}</div>
              <div className="text-sm text-white/70">Votes</div>
            </CardContent>
          </Card>
          <Card className="bg-card/20 backdrop-blur border-white/10">
            <CardContent className="p-4 text-center">
              <Trophy className="w-8 h-8 mx-auto mb-2 text-orange-400" />
              <div className="text-2xl font-bold text-white">{stats.activeChallenges}</div>
              <div className="text-sm text-white/70">Active Challenges</div>
            </CardContent>
          </Card>
        </div>

        {/* Current User Position */}
        {currentUser && (
          <Card className="mb-8 bg-card/20 backdrop-blur border-yellow-400/20">
            <CardHeader>
              <CardTitle className="text-yellow-400">Your Position</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4 p-4 rounded-lg bg-primary/10">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-lg font-bold text-primary-foreground">
                    {currentUser.rank}
                  </div>
                  <div className="w-12 h-12 rounded-full bg-gradient-to-r from-yellow-400 to-orange-500 flex items-center justify-center text-lg font-bold text-black">
                    {currentUser.display_name?.[0] || currentUser.username?.[0] || "?"}
                  </div>
                </div>

                <div className="flex-1">
                  <div className="font-semibold text-lg">{currentUser.display_name || currentUser.username}</div>
                  <div className="text-sm text-muted-foreground">@{currentUser.username}</div>
                </div>

                <div className="grid grid-cols-3 gap-6 text-center">
                  <div>
                    <div className="font-bold text-xl text-yellow-400">{currentUser.total_score}</div>
                    <div className="text-xs text-muted-foreground">Points</div>
                  </div>
                  <div>
                    <div className="font-bold text-lg">{currentUser.memes_created}</div>
                    <div className="text-xs text-muted-foreground">Memes</div>
                  </div>
                  <div>
                    <div className="font-bold text-lg">{currentUser.battles_won}</div>
                    <div className="text-xs text-muted-foreground">Wins</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Leaderboard Tabs */}
        <Tabs defaultValue="all-time" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 bg-card/20 backdrop-blur">
            <TabsTrigger value="all-time" className="data-[state=active]:bg-yellow-400 data-[state=active]:text-black">
              All Time
            </TabsTrigger>
            <TabsTrigger value="monthly" className="data-[state=active]:bg-yellow-400 data-[state=active]:text-black">
              This Month
            </TabsTrigger>
            <TabsTrigger value="weekly" className="data-[state=active]:bg-yellow-400 data-[state=active]:text-black">
              This Week
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all-time">
            <Card className="bg-card/20 backdrop-blur border-white/10">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-white">
                  <TrendingUp className="w-5 h-5" />
                  All-Time Champions
                </CardTitle>
              </CardHeader>
              <CardContent>{renderLeaderboard(allTimeLeaders)}</CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="monthly">
            <Card className="bg-card/20 backdrop-blur border-white/10">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-white">
                  <Trophy className="w-5 h-5" />
                  Monthly Leaders
                </CardTitle>
              </CardHeader>
              <CardContent>{renderLeaderboard(monthlyLeaders)}</CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="weekly">
            <Card className="bg-card/20 backdrop-blur border-white/10">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-white">
                  <Zap className="w-5 h-5" />
                  Weekly Warriors
                </CardTitle>
              </CardHeader>
              <CardContent>{renderLeaderboard(weeklyLeaders)}</CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

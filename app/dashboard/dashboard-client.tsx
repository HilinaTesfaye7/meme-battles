"use client"

import { useState, useEffect } from "react"
import { createBrowserClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { Trophy, Target, Zap, TrendingUp, Award } from "lucide-react"
import Link from "next/link"

interface UserStats {
  total_memes: number
  total_votes_received: number
  total_votes_cast: number
  challenges_participated: number
  current_rank: number
  total_score: number
  level: number
  experience_points: number
}

interface RecentMeme {
  id: string
  image_url: string
  votes_count: number
  created_at: string
  challenge_title?: string
}

interface Achievement {
  id: string
  title: string
  description: string
  icon: string
  unlocked_at: string
}

export default function DashboardClient() {
  const [userStats, setUserStats] = useState<UserStats | null>(null)
  const [recentMemes, setRecentMemes] = useState<RecentMeme[]>([])
  const [achievements, setAchievements] = useState<Achievement[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createBrowserClient()

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return

      // Fetch user stats
      const { data: stats } = await supabase
        .from("user_profiles")
        .select(
          "total_memes, total_votes_received, total_votes_cast, challenges_participated, current_rank, total_score",
        )
        .eq("id", user.id)
        .single()

      if (stats) {
        const level = Math.floor(stats.total_score / 1000) + 1
        const experiencePoints = stats.total_score % 1000
        setUserStats({ ...stats, level, experience_points: experiencePoints })
      }

      // Fetch recent memes
      const { data: memes } = await supabase
        .from("user_memes")
        .select(`
          id,
          image_url,
          votes_count,
          created_at,
          daily_challenges(title)
        `)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(6)

      if (memes) {
        setRecentMemes(
          memes.map((meme) => ({
            ...meme,
            challenge_title: meme.daily_challenges?.title,
          })),
        )
      }

      // Mock achievements for now
      setAchievements([
        {
          id: "1",
          title: "First Meme",
          description: "Created your first meme",
          icon: "🎯",
          unlocked_at: new Date().toISOString(),
        },
        {
          id: "2",
          title: "Vote Master",
          description: "Cast 50 votes",
          icon: "🗳️",
          unlocked_at: new Date().toISOString(),
        },
      ])
    } catch (error) {
      console.error("Error fetching dashboard data:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading your dashboard...</div>
      </div>
    )
  }

  const nextLevelProgress = userStats ? (userStats.experience_points / 1000) * 100 : 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Your Meme Dashboard</h1>
          <p className="text-blue-200">Track your progress and dominate the leaderboards!</p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-white/10 border-white/20 text-white">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Level</CardTitle>
              <Trophy className="h-4 w-4 text-yellow-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{userStats?.level || 1}</div>
              <Progress value={nextLevelProgress} className="mt-2" />
              <p className="text-xs text-blue-200 mt-1">{userStats?.experience_points || 0}/1000 XP to next level</p>
            </CardContent>
          </Card>

          <Card className="bg-white/10 border-white/20 text-white">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Rank</CardTitle>
              <Award className="h-4 w-4 text-orange-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">#{userStats?.current_rank || "N/A"}</div>
              <p className="text-xs text-blue-200">Global ranking</p>
            </CardContent>
          </Card>

          <Card className="bg-white/10 border-white/20 text-white">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Score</CardTitle>
              <TrendingUp className="h-4 w-4 text-green-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{userStats?.total_score || 0}</div>
              <p className="text-xs text-blue-200">Points earned</p>
            </CardContent>
          </Card>

          <Card className="bg-white/10 border-white/20 text-white">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Memes Created</CardTitle>
              <Zap className="h-4 w-4 text-purple-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{userStats?.total_memes || 0}</div>
              <p className="text-xs text-blue-200">Total creations</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="bg-white/10 border-white/20">
            <TabsTrigger value="overview" className="data-[state=active]:bg-white/20">
              Overview
            </TabsTrigger>
            <TabsTrigger value="memes" className="data-[state=active]:bg-white/20">
              My Memes
            </TabsTrigger>
            <TabsTrigger value="achievements" className="data-[state=active]:bg-white/20">
              Achievements
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Activity Stats */}
              <Card className="bg-white/10 border-white/20 text-white">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5" />
                    Activity Stats
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between">
                    <span>Votes Received</span>
                    <Badge variant="secondary">{userStats?.total_votes_received || 0}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>Votes Cast</span>
                    <Badge variant="secondary">{userStats?.total_votes_cast || 0}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>Challenges Joined</span>
                    <Badge variant="secondary">{userStats?.challenges_participated || 0}</Badge>
                  </div>
                </CardContent>
              </Card>

              {/* Quick Actions */}
              <Card className="bg-white/10 border-white/20 text-white">
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                  <CardDescription className="text-blue-200">Jump into the action</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button
                    asChild
                    className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
                  >
                    <Link href="/create">Create New Meme</Link>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    className="w-full border-white/20 text-white hover:bg-white/10 bg-transparent"
                  >
                    <Link href="/challenges">Join Daily Challenge</Link>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    className="w-full border-white/20 text-white hover:bg-white/10 bg-transparent"
                  >
                    <Link href="/battle">Battle Mode</Link>
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="memes" className="space-y-6">
            <Card className="bg-white/10 border-white/20 text-white">
              <CardHeader>
                <CardTitle>Your Recent Memes</CardTitle>
                <CardDescription className="text-blue-200">Your latest creations and their performance</CardDescription>
              </CardHeader>
              <CardContent>
                {recentMemes.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {recentMemes.map((meme) => (
                      <div key={meme.id} className="bg-white/5 rounded-lg p-4 border border-white/10">
                        <img
                          src={meme.image_url || "/placeholder.svg"}
                          alt="Your meme"
                          className="w-full h-32 object-cover rounded mb-3"
                        />
                        <div className="flex justify-between items-center mb-2">
                          <Badge variant="secondary">{meme.votes_count} votes</Badge>
                          <span className="text-xs text-blue-200">
                            {new Date(meme.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        {meme.challenge_title && (
                          <p className="text-xs text-blue-300">Challenge: {meme.challenge_title}</p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-blue-200 mb-4">You haven't created any memes yet!</p>
                    <Button asChild className="bg-gradient-to-r from-purple-600 to-blue-600">
                      <Link href="/create">Create Your First Meme</Link>
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="achievements" className="space-y-6">
            <Card className="bg-white/10 border-white/20 text-white">
              <CardHeader>
                <CardTitle>Your Achievements</CardTitle>
                <CardDescription className="text-blue-200">Milestones you've unlocked</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {achievements.map((achievement) => (
                    <div key={achievement.id} className="bg-white/5 rounded-lg p-4 border border-white/10">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-2xl">{achievement.icon}</span>
                        <div>
                          <h3 className="font-semibold">{achievement.title}</h3>
                          <p className="text-sm text-blue-200">{achievement.description}</p>
                        </div>
                      </div>
                      <p className="text-xs text-blue-300">
                        Unlocked: {new Date(achievement.unlocked_at).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Calendar, Trophy, Users, ArrowLeft } from "lucide-react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"

interface Challenge {
  id: string
  title: string
  description: string
  theme: string
  start_date: string
  end_date: string
  is_active: boolean
  prize_description: string
  max_submissions: number
  template_id?: string
}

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

interface ChallengeDetailClientProps {
  challenge: Challenge
}

export function ChallengeDetailClient({ challenge }: ChallengeDetailClientProps) {
  const [submissions, setSubmissions] = useState<Meme[]>([])
  const [userSubmitted, setUserSubmitted] = useState(false)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    fetchSubmissions()
    checkUserSubmission()
  }, [challenge.id])

  const fetchSubmissions = async () => {
    try {
      const supabase = createClient()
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
        .eq("challenge_id", challenge.id)
        .order("vote_count", { ascending: false })
        .limit(20)

      if (error) throw error
      setSubmissions(data || [])
    } catch (error) {
      console.error("Error fetching submissions:", error)
    } finally {
      setLoading(false)
    }
  }

  const checkUserSubmission = async () => {
    try {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return

      const { data, error } = await supabase
        .from("memes")
        .select("id")
        .eq("challenge_id", challenge.id)
        .eq("user_id", user.id)
        .single()

      if (!error && data) {
        setUserSubmitted(true)
      }
    } catch (error) {
      console.error("Error checking user submission:", error)
    }
  }

  const startDate = new Date(challenge.start_date)
  const endDate = new Date(challenge.end_date)
  const now = new Date()
  const isActive = challenge.is_active && now >= startDate && now <= endDate
  const isUpcoming = now < startDate
  const isEnded = now > endDate

  const timeRemaining = isActive ? endDate.getTime() - now.getTime() : 0
  const hoursRemaining = Math.floor(timeRemaining / (1000 * 60 * 60))
  const minutesRemaining = Math.floor((timeRemaining % (1000 * 60 * 60)) / (1000 * 60))

  const submissionProgress = (submissions.length / challenge.max_submissions) * 100

  const getStatusBadge = () => {
    if (isEnded) return <Badge variant="secondary">Ended</Badge>
    if (isUpcoming) return <Badge variant="outline">Upcoming</Badge>
    if (isActive) return <Badge className="bg-green-500 text-white">Active</Badge>
    return <Badge variant="secondary">Inactive</Badge>
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center gap-4 mb-8">
          <Button variant="outline" onClick={() => router.push("/challenges")} className="bg-transparent">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Challenges
          </Button>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Challenge Info */}
          <div className="lg:col-span-1">
            <Card className="sticky top-8">
              <CardHeader>
                <div className="space-y-4">
                  <div>
                    <CardTitle className="text-2xl">{challenge.title}</CardTitle>
                    <div className="flex items-center gap-2 mt-2">
                      {getStatusBadge()}
                      <Badge variant="outline" className="capitalize">
                        {challenge.theme}
                      </Badge>
                    </div>
                  </div>

                  {isActive && (
                    <div className="text-center p-4 bg-green-500/10 rounded-lg">
                      <div className="text-2xl font-bold text-green-400">
                        {hoursRemaining}h {minutesRemaining}m
                      </div>
                      <div className="text-sm text-muted-foreground">Time remaining</div>
                    </div>
                  )}
                </div>
              </CardHeader>

              <CardContent className="space-y-6">
                <p className="text-muted-foreground">{challenge.description}</p>

                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <Calendar className="w-5 h-5 text-muted-foreground" />
                    <div>
                      <div className="font-medium">Duration</div>
                      <div className="text-sm text-muted-foreground">
                        {startDate.toLocaleDateString()} - {endDate.toLocaleDateString()}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Users className="w-5 h-5 text-muted-foreground" />
                        <span className="font-medium">Submissions</span>
                      </div>
                      <span className="text-muted-foreground">
                        {submissions.length} / {challenge.max_submissions}
                      </span>
                    </div>
                    <Progress value={submissionProgress} className="h-2" />
                  </div>

                  <div className="p-4 bg-yellow-400/10 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Trophy className="w-5 h-5 text-yellow-400" />
                      <span className="font-medium text-yellow-400">Prize</span>
                    </div>
                    <p className="text-sm text-muted-foreground">{challenge.prize_description}</p>
                  </div>
                </div>

                {isActive && !userSubmitted && (
                  <Button
                    onClick={() => router.push(`/create?challenge=${challenge.id}`)}
                    className="w-full bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-black"
                  >
                    Join Challenge
                  </Button>
                )}
                {userSubmitted && (
                  <Button variant="outline" disabled className="w-full bg-transparent">
                    Already Submitted
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Submissions */}
          <div className="lg:col-span-2">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-white">Submissions</h2>
                <div className="text-sm text-white/70">{submissions.length} entries</div>
              </div>

              {loading ? (
                <div className="text-center py-12">
                  <div className="text-white/70">Loading submissions...</div>
                </div>
              ) : submissions.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2">
                  {submissions.map((meme) => (
                    <Card key={meme.id} className="hover:shadow-lg transition-shadow">
                      <CardContent className="p-4">
                        <div className="aspect-square mb-3 overflow-hidden rounded-lg bg-muted">
                          <img
                            src={meme.image_url || "/placeholder.svg"}
                            alt={meme.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="space-y-2">
                          <h3 className="font-semibold truncate">{meme.title}</h3>
                          <div className="flex items-center justify-between text-sm text-muted-foreground">
                            <span>by {meme.profiles?.display_name || meme.profiles?.username}</span>
                            <span>{meme.vote_count} votes</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="text-xl text-white/70">No submissions yet</div>
                  <div className="text-white/50 mt-2">Be the first to submit a meme!</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

"use client"

import { useState, useEffect } from "react"
import { ChallengeCard } from "@/components/challenge-card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { createClient } from "@/lib/supabase/client"
import { ArrowLeft } from "lucide-react"
import { useRouter } from "next/navigation"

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
  submission_count?: number
}

export function ChallengesClient() {
  const [challenges, setChallenges] = useState<Challenge[]>([])
  const [userSubmissions, setUserSubmissions] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("active")
  const router = useRouter()

  useEffect(() => {
    fetchChallenges()
    fetchUserSubmissions()
  }, [])

  const fetchChallenges = async () => {
    try {
      const supabase = createClient()
      const { data, error } = await supabase
        .from("daily_challenges")
        .select("*")
        .order("start_date", { ascending: false })

      if (error) throw error

      // Add submission counts (in a real app, you'd do this with a join or separate query)
      const challengesWithCounts = data?.map((challenge) => ({
        ...challenge,
        submission_count: Math.floor(Math.random() * challenge.max_submissions), // Mock data
      }))

      setChallenges(challengesWithCounts || [])
    } catch (error) {
      console.error("Error fetching challenges:", error)
    } finally {
      setLoading(false)
    }
  }

  const fetchUserSubmissions = async () => {
    try {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return

      const { data, error } = await supabase
        .from("memes")
        .select("challenge_id")
        .eq("user_id", user.id)
        .not("challenge_id", "is", null)

      if (error) throw error

      const submittedChallenges = new Set(data?.map((meme) => meme.challenge_id).filter(Boolean) || [])
      setUserSubmissions(submittedChallenges)
    } catch (error) {
      console.error("Error fetching user submissions:", error)
    }
  }

  const filterChallenges = (status: string) => {
    const now = new Date()
    return challenges.filter((challenge) => {
      const startDate = new Date(challenge.start_date)
      const endDate = new Date(challenge.end_date)

      switch (status) {
        case "active":
          return challenge.is_active && now >= startDate && now <= endDate
        case "upcoming":
          return now < startDate
        case "ended":
          return now > endDate
        default:
          return true
      }
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading challenges...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
            Daily Challenges
          </h1>
          <Button variant="outline" onClick={() => router.push("/dashboard")} className="bg-transparent">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 bg-card/20 backdrop-blur">
            <TabsTrigger value="active" className="data-[state=active]:bg-yellow-400 data-[state=active]:text-black">
              Active ({filterChallenges("active").length})
            </TabsTrigger>
            <TabsTrigger value="upcoming" className="data-[state=active]:bg-yellow-400 data-[state=active]:text-black">
              Upcoming ({filterChallenges("upcoming").length})
            </TabsTrigger>
            <TabsTrigger value="ended" className="data-[state=active]:bg-yellow-400 data-[state=active]:text-black">
              Ended ({filterChallenges("ended").length})
            </TabsTrigger>
            <TabsTrigger value="all" className="data-[state=active]:bg-yellow-400 data-[state=active]:text-black">
              All ({challenges.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="active" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filterChallenges("active").map((challenge) => (
                <ChallengeCard
                  key={challenge.id}
                  challenge={challenge}
                  userSubmitted={userSubmissions.has(challenge.id)}
                />
              ))}
            </div>
            {filterChallenges("active").length === 0 && (
              <div className="text-center py-12">
                <div className="text-xl text-white/70">No active challenges</div>
                <div className="text-white/50 mt-2">Check back soon for new challenges!</div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="upcoming" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filterChallenges("upcoming").map((challenge) => (
                <ChallengeCard key={challenge.id} challenge={challenge} />
              ))}
            </div>
            {filterChallenges("upcoming").length === 0 && (
              <div className="text-center py-12">
                <div className="text-xl text-white/70">No upcoming challenges</div>
                <div className="text-white/50 mt-2">New challenges are added regularly!</div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="ended" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filterChallenges("ended").map((challenge) => (
                <ChallengeCard key={challenge.id} challenge={challenge} />
              ))}
            </div>
            {filterChallenges("ended").length === 0 && (
              <div className="text-center py-12">
                <div className="text-xl text-white/70">No ended challenges</div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="all" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {challenges.map((challenge) => (
                <ChallengeCard
                  key={challenge.id}
                  challenge={challenge}
                  userSubmitted={userSubmissions.has(challenge.id)}
                />
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

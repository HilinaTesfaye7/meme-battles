"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Calendar, Trophy, Users, Clock } from "lucide-react"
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

interface ChallengeCardProps {
  challenge: Challenge
  userSubmitted?: boolean
}

export function ChallengeCard({ challenge, userSubmitted = false }: ChallengeCardProps) {
  const router = useRouter()
  const [isJoining, setIsJoining] = useState(false)

  const startDate = new Date(challenge.start_date)
  const endDate = new Date(challenge.end_date)
  const now = new Date()
  const isActive = challenge.is_active && now >= startDate && now <= endDate
  const isUpcoming = now < startDate
  const isEnded = now > endDate

  const timeRemaining = isActive ? endDate.getTime() - now.getTime() : 0
  const hoursRemaining = Math.floor(timeRemaining / (1000 * 60 * 60))
  const minutesRemaining = Math.floor((timeRemaining % (1000 * 60 * 60)) / (1000 * 60))

  const submissionProgress = challenge.submission_count
    ? (challenge.submission_count / challenge.max_submissions) * 100
    : 0

  const handleJoinChallenge = async () => {
    setIsJoining(true)
    // Navigate to create page with challenge context
    router.push(`/create?challenge=${challenge.id}`)
  }

  const getStatusBadge = () => {
    if (isEnded) return <Badge variant="secondary">Ended</Badge>
    if (isUpcoming) return <Badge variant="outline">Upcoming</Badge>
    if (isActive) return <Badge className="bg-green-500 text-white">Active</Badge>
    return <Badge variant="secondary">Inactive</Badge>
  }

  const getStatusColor = () => {
    if (isEnded) return "text-muted-foreground"
    if (isUpcoming) return "text-blue-400"
    if (isActive) return "text-green-400"
    return "text-muted-foreground"
  }

  return (
    <Card className="hover:shadow-lg transition-shadow border-2 hover:border-yellow-400/50">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <CardTitle className="text-xl">{challenge.title}</CardTitle>
            <div className="flex items-center gap-2">
              {getStatusBadge()}
              <Badge variant="outline" className="capitalize">
                {challenge.theme}
              </Badge>
            </div>
          </div>
          {isActive && (
            <div className={`text-right ${getStatusColor()}`}>
              <div className="text-sm font-medium">
                {hoursRemaining}h {minutesRemaining}m left
              </div>
              <div className="text-xs text-muted-foreground">Time remaining</div>
            </div>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <p className="text-muted-foreground">{challenge.description}</p>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-muted-foreground" />
            <div>
              <div className="font-medium">Start</div>
              <div className="text-muted-foreground">{startDate.toLocaleDateString()}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-muted-foreground" />
            <div>
              <div className="font-medium">End</div>
              <div className="text-muted-foreground">{endDate.toLocaleDateString()}</div>
            </div>
          </div>
        </div>

        {challenge.submission_count !== undefined && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-muted-foreground" />
                <span>Submissions</span>
              </div>
              <span className="text-muted-foreground">
                {challenge.submission_count} / {challenge.max_submissions}
              </span>
            </div>
            <Progress value={submissionProgress} className="h-2" />
          </div>
        )}

        <div className="flex items-center gap-2 p-3 bg-yellow-400/10 rounded-lg">
          <Trophy className="w-4 h-4 text-yellow-400" />
          <div className="text-sm">
            <div className="font-medium text-yellow-400">Prize</div>
            <div className="text-muted-foreground">{challenge.prize_description}</div>
          </div>
        </div>

        <div className="flex gap-2">
          {isActive && !userSubmitted && (
            <Button
              onClick={handleJoinChallenge}
              disabled={isJoining}
              className="flex-1 bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-black"
            >
              {isJoining ? "Joining..." : "Join Challenge"}
            </Button>
          )}
          {userSubmitted && (
            <Button variant="outline" disabled className="flex-1 bg-transparent">
              Already Submitted
            </Button>
          )}
          {isEnded && (
            <Button variant="outline" disabled className="flex-1 bg-transparent">
              Challenge Ended
            </Button>
          )}
          {isUpcoming && (
            <Button variant="outline" disabled className="flex-1 bg-transparent">
              Starts {startDate.toLocaleDateString()}
            </Button>
          )}
          <Button variant="outline" onClick={() => router.push(`/challenges/${challenge.id}`)}>
            View Details
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

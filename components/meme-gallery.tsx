"use client"

import { useState, useEffect } from "react"
import { MemeCard } from "./meme-card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createClient } from "@/lib/supabase/client"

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

interface MemeGalleryProps {
  challengeId?: string
  userId?: string
  showChallenge?: boolean
  title?: string
}

export function MemeGallery({ challengeId, userId, showChallenge = false, title = "Memes" }: MemeGalleryProps) {
  const [memes, setMemes] = useState<Meme[]>([])
  const [loading, setLoading] = useState(true)
  const [sortBy, setSortBy] = useState<"hot" | "new" | "top">("hot")
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)

  useEffect(() => {
    fetchMemes(true)
  }, [challengeId, userId, sortBy])

  const fetchMemes = async (reset = false) => {
    try {
      const supabase = createClient()
      const currentPage = reset ? 1 : page
      const limit = 12

      let query = supabase
        .from("memes")
        .select(
          `
          *,
          profiles:user_id (
            username,
            display_name,
            avatar_url
          )
        `,
        )
        .range((currentPage - 1) * limit, currentPage * limit - 1)

      // Apply filters
      if (challengeId) {
        query = query.eq("challenge_id", challengeId)
      }
      if (userId) {
        query = query.eq("user_id", userId)
      }

      // Apply sorting
      switch (sortBy) {
        case "hot":
          query = query.order("score", { ascending: false }).order("created_at", { ascending: false })
          break
        case "new":
          query = query.order("created_at", { ascending: false })
          break
        case "top":
          query = query.order("vote_count", { ascending: false }).order("created_at", { ascending: false })
          break
      }

      const { data, error } = await query

      if (error) throw error

      // Fetch user votes for these memes
      const {
        data: { user },
      } = await supabase.auth.getUser()

      let memesWithVotes = data || []

      if (user) {
        const memeIds = memesWithVotes.map((meme) => meme.id)
        const { data: votes } = await supabase
          .from("votes")
          .select("meme_id, vote_type")
          .eq("user_id", user.id)
          .in("meme_id", memeIds)

        const voteMap = new Map(votes?.map((vote) => [vote.meme_id, vote.vote_type]) || [])

        memesWithVotes = memesWithVotes.map((meme) => ({
          ...meme,
          user_vote: voteMap.get(meme.id) || null,
        }))
      }

      if (reset) {
        setMemes(memesWithVotes)
        setPage(2)
      } else {
        setMemes((prev) => [...prev, ...memesWithVotes])
        setPage((prev) => prev + 1)
      }

      setHasMore(memesWithVotes.length === limit)
    } catch (error) {
      console.error("Error fetching memes:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleVoteChange = (memeId: string, newVoteCount: number) => {
    setMemes((prev) => prev.map((meme) => (meme.id === memeId ? { ...meme, vote_count: newVoteCount } : meme)))
  }

  const loadMore = () => {
    fetchMemes(false)
  }

  if (loading && memes.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Loading memes...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">{title}</h2>
        <Select value={sortBy} onValueChange={(value: "hot" | "new" | "top") => setSortBy(value)}>
          <SelectTrigger className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="hot">Hot</SelectItem>
            <SelectItem value="new">New</SelectItem>
            <SelectItem value="top">Top</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {memes.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {memes.map((meme) => (
              <MemeCard key={meme.id} meme={meme} onVoteChange={handleVoteChange} showChallenge={showChallenge} />
            ))}
          </div>

          {hasMore && (
            <div className="text-center">
              <Button onClick={loadMore} variant="outline" disabled={loading}>
                {loading ? "Loading..." : "Load More"}
              </Button>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-12">
          <div className="text-xl text-muted-foreground">No memes found</div>
          <div className="text-muted-foreground mt-2">Be the first to create one!</div>
        </div>
      )}
    </div>
  )
}

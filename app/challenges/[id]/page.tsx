import { redirect, notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { ChallengeDetailClient } from "./challenge-detail-client"

interface ChallengeDetailPageProps {
  params: Promise<{ id: string }>
}

export default async function ChallengeDetailPage({ params }: ChallengeDetailPageProps) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    redirect("/auth/login")
  }

  // Fetch challenge details
  const { data: challenge, error } = await supabase.from("daily_challenges").select("*").eq("id", id).single()

  if (error || !challenge) {
    notFound()
  }

  return <ChallengeDetailClient challenge={challenge} />
}

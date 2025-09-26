import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { LeaderboardClient } from "./leaderboard-client"

export default async function LeaderboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/auth/login")
  }

  return <LeaderboardClient />
}

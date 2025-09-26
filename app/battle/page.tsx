import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { BattleClient } from "./battle-client"

export default async function BattlePage() {
  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/auth/login")
  }

  return <BattleClient />
}

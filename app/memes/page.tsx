import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { MemesClient } from "./memes-client"

export default async function MemesPage() {
  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/auth/login")
  }

  return <MemesClient />
}

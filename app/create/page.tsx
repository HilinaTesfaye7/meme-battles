import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { CreateMemeClient } from "./create-meme-client"

export default async function CreatePage() {
  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/auth/login")
  }

  return <CreateMemeClient />
}

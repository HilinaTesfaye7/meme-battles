"use client"

import { createClient } from "@/lib/supabase/client"
import { useRouter, useSearchParams } from "next/navigation"
import { useEffect } from "react"

export default function AuthCallback() {
  const router = useRouter()
  const searchParams = useSearchParams()

  useEffect(() => {
    const handleAuthCallback = async () => {
      const supabase = createClient()

      try {
        const { data, error } = await supabase.auth.getSession()

        if (error) {
          console.error("Auth callback error:", error)
          router.push("/auth/login?error=callback_error")
          return
        }

        if (data.session) {
          // Check if user profile exists, if not create one
          const { data: profile } = await supabase
            .from("user_profiles")
            .select("*")
            .eq("user_id", data.session.user.id)
            .single()

          if (!profile) {
            // Create profile for OAuth user
            const { error: profileError } = await supabase.from("user_profiles").insert({
              user_id: data.session.user.id,
              username: data.session.user.email?.split("@")[0] || "user",
              display_name:
                data.session.user.user_metadata?.full_name || data.session.user.email?.split("@")[0] || "User",
              avatar_url: data.session.user.user_metadata?.avatar_url,
            })

            if (profileError) {
              console.error("Profile creation error:", profileError)
            }
          }

          router.push("/dashboard")
        } else {
          router.push("/auth/login")
        }
      } catch (error) {
        console.error("Unexpected error:", error)
        router.push("/auth/login?error=unexpected_error")
      }
    }

    handleAuthCallback()
  }, [router, searchParams])

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
      <div className="text-center">
        <div className="text-4xl font-bold bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent mb-4">
          MEME BATTLES
        </div>
        <div className="text-white">Completing sign in...</div>
      </div>
    </div>
  )
}

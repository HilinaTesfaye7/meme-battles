"use client"

import type React from "react"

import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { useState } from "react"

interface OAuthButtonProps {
  provider: "google"
  children: React.ReactNode
  className?: string
}

export function OAuthButton({ provider, children, className }: OAuthButtonProps) {
  const [isLoading, setIsLoading] = useState(false)

  const handleOAuth = async () => {
    const supabase = createClient()
    setIsLoading(true)

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      })

      if (error) {
        console.error("OAuth error:", error)
        setIsLoading(false)
      }
    } catch (error) {
      console.error("Unexpected OAuth error:", error)
      setIsLoading(false)
    }
  }

  return (
    <Button type="button" variant="outline" onClick={handleOAuth} disabled={isLoading} className={className}>
      {isLoading ? "Connecting..." : children}
    </Button>
  )
}

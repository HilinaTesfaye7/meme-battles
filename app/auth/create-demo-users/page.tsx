"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { createBrowserClient } from "@/lib/supabase/client"
import { CheckCircle, AlertCircle, Loader2 } from "lucide-react"

export default function CreateDemoUsersPage() {
  const [status, setStatus] = useState<"idle" | "creating" | "success" | "error">("idle")
  const [message, setMessage] = useState("")
  const supabase = createBrowserClient()

  const createDemoUsers = async () => {
    setStatus("creating")
    setMessage("Creating demo users...")

    const demoUsers = [
      {
        email: "demo@memebattles.com",
        password: "demo123",
        username: "demo_user",
        full_name: "Demo User",
      },
      {
        email: "test@memebattles.com",
        password: "test123",
        username: "test_user",
        full_name: "Test User",
      },
    ]

    try {
      for (const user of demoUsers) {
        console.log("[v0] Creating user:", user.email)

        // First check if user already exists by trying to sign in
        const { data: existingUser } = await supabase.auth.signInWithPassword({
          email: user.email,
          password: user.password,
        })

        if (existingUser.user) {
          console.log("[v0] User already exists:", user.email)
          continue
        }

        // Create the user
        const { data, error } = await supabase.auth.signUp({
          email: user.email,
          password: user.password,
          options: {
            data: {
              full_name: user.full_name,
              username: user.username,
            },
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        })

        if (error) {
          console.error("[v0] Error creating user:", user.email, error)
          throw error
        }

        console.log("[v0] Successfully created user:", user.email)
      }

      setStatus("success")
      setMessage(
        "Demo users created successfully! You can now login with:\n• demo@memebattles.com / demo123\n• test@memebattles.com / test123",
      )
    } catch (error: any) {
      console.error("[v0] Error creating demo users:", error)
      setStatus("error")
      setMessage(`Error: ${error.message}`)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">Create Demo Users</CardTitle>
          <CardDescription>Create test accounts for the Meme Battles platform</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {status === "idle" && (
            <Button onClick={createDemoUsers} className="w-full">
              Create Demo Users
            </Button>
          )}

          {status === "creating" && (
            <div className="flex items-center justify-center space-x-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Creating users...</span>
            </div>
          )}

          {status === "success" && (
            <div className="space-y-3">
              <div className="flex items-center space-x-2 text-green-600">
                <CheckCircle className="h-5 w-5" />
                <span className="font-medium">Success!</span>
              </div>
              <div className="text-sm text-gray-600 whitespace-pre-line">{message}</div>
              <Button asChild className="w-full">
                <a href="/auth/login">Go to Login</a>
              </Button>
            </div>
          )}

          {status === "error" && (
            <div className="space-y-3">
              <div className="flex items-center space-x-2 text-red-600">
                <AlertCircle className="h-5 w-5" />
                <span className="font-medium">Error</span>
              </div>
              <div className="text-sm text-red-600">{message}</div>
              <Button onClick={createDemoUsers} variant="outline" className="w-full bg-transparent">
                Try Again
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

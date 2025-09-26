"use client"

import type React from "react"

import { createBrowserClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { OAuthButton } from "@/components/oauth-button"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isCreatingDemo, setIsCreatingDemo] = useState(false)
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    const supabase = createBrowserClient()
    setIsLoading(true)
    setError(null)

    console.log("[v0] Attempting login with email:", email)

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      console.log("[v0] Login response:", { data, error })

      if (error) {
        if (error.message === "Invalid login credentials") {
          throw new Error("Invalid email or password. If using demo credentials, make sure to create demo users first.")
        }
        throw error
      }

      console.log("[v0] Login successful, redirecting to dashboard")
      router.push("/dashboard")
    } catch (error: unknown) {
      console.log("[v0] Login error:", error)
      setError(error instanceof Error ? error.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  const createDemoUsers = async () => {
    setIsCreatingDemo(true)
    setError(null)
    const supabase = createBrowserClient()

    try {
      console.log("[v0] Creating demo user...")
      const { data, error } = await supabase.auth.signUp({
        email: "demo@memebattles.com",
        password: "demo123",
        options: {
          data: {
            full_name: "Demo User",
            username: "demo_user",
          },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      })

      if (error && !error.message.includes("already registered")) {
        throw error
      }

      console.log("[v0] Demo user created successfully")
      setEmail("demo@memebattles.com")
      setPassword("demo123")
      setError("Demo user created! You can now login with the credentials above.")
    } catch (error: unknown) {
      console.log("[v0] Error creating demo user:", error)
      setError(error instanceof Error ? error.message : "Failed to create demo user")
    } finally {
      setIsCreatingDemo(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 p-4">
      <div className="w-full max-w-md">
        <Card className="border-0 shadow-2xl bg-card/95 backdrop-blur">
          <CardHeader className="text-center space-y-2">
            <div className="text-4xl font-bold bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
              MEME BATTLES
            </div>
            <CardTitle className="text-2xl text-foreground">Welcome Back</CardTitle>
            <CardDescription className="text-muted-foreground">Sign in to join the meme competition</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <OAuthButton provider="google" className="w-full bg-white hover:bg-gray-50 text-gray-900 border-gray-300">
                <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                Continue with Google
              </OAuthButton>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-muted-foreground/20" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-card px-2 text-muted-foreground">Or continue with email</span>
                </div>
              </div>
            </div>

            <form onSubmit={handleLogin} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="demo@memebattles.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-background/50"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="demo123"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-background/50"
                />
              </div>
              {error && (
                <div
                  className={`text-sm p-3 rounded-md ${
                    error.includes("created!")
                      ? "text-green-700 bg-green-100 border border-green-300"
                      : "text-destructive bg-destructive/10"
                  }`}
                >
                  {error}
                </div>
              )}

              <div className="text-xs text-muted-foreground bg-muted/20 p-3 rounded-md space-y-2">
                <div>
                  <strong>Demo Credentials:</strong>
                  <br />
                  Email: demo@memebattles.com
                  <br />
                  Password: demo123
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={createDemoUsers}
                  disabled={isCreatingDemo}
                  className="w-full text-xs bg-transparent"
                >
                  {isCreatingDemo ? "Creating Demo User..." : "Create Demo User"}
                </Button>
              </div>

              <Button
                type="submit"
                className="w-full bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-black font-semibold"
                disabled={isLoading}
              >
                {isLoading ? "Signing In..." : "Enter the Battle"}
              </Button>
            </form>
            <div className="mt-6 text-center text-sm text-muted-foreground">
              New to Meme Battles?{" "}
              <Link href="/auth/signup" className="text-yellow-400 hover:text-yellow-300 underline underline-offset-4">
                Join the Fight
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

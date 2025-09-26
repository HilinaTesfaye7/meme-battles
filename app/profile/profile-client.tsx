"use client"

import { useState, useEffect } from "react"
import { createBrowserClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Settings, Trophy } from "lucide-react"
import { toast } from "@/hooks/use-toast"

interface UserProfile {
  id: string
  username: string
  bio: string
  avatar_url: string
  total_memes: number
  total_votes_received: number
  current_rank: number
  total_score: number
  created_at: string
}

export default function ProfileClient() {
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [formData, setFormData] = useState({
    username: "",
    bio: "",
  })
  const supabase = createBrowserClient()

  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return

      const { data: profileData } = await supabase.from("user_profiles").select("*").eq("id", user.id).single()

      if (profileData) {
        setProfile(profileData)
        setFormData({
          username: profileData.username || "",
          bio: profileData.bio || "",
        })
      }
    } catch (error) {
      console.error("Error fetching profile:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    if (!profile) return

    setSaving(true)
    try {
      const { error } = await supabase
        .from("user_profiles")
        .update({
          username: formData.username,
          bio: formData.bio,
        })
        .eq("id", profile.id)

      if (error) throw error

      setProfile({ ...profile, ...formData })
      toast({
        title: "Profile updated",
        description: "Your profile has been successfully updated.",
      })
    } catch (error) {
      console.error("Error updating profile:", error)
      toast({
        title: "Error",
        description: "Failed to update profile. Please try again.",
        variant: "destructive",
      })
    } finally {
      setSaving(false)
    }
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    window.location.href = "/"
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading your profile...</div>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center">
        <div className="text-white text-xl">Profile not found</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Your Profile</h1>
          <p className="text-blue-200">Manage your account and view your stats</p>
        </div>

        {/* Profile Header */}
        <Card className="bg-white/10 border-white/20 text-white mb-8">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row items-center gap-6">
              <Avatar className="w-24 h-24">
                <AvatarImage src={profile.avatar_url || "/placeholder.svg"} />
                <AvatarFallback className="bg-gradient-to-r from-purple-600 to-blue-600 text-white text-2xl">
                  {profile.username?.charAt(0)?.toUpperCase() || "U"}
                </AvatarFallback>
              </Avatar>

              <div className="flex-1 text-center md:text-left">
                <h2 className="text-2xl font-bold mb-2">{profile.username || "Anonymous User"}</h2>
                <p className="text-blue-200 mb-4">{profile.bio || "No bio yet"}</p>

                <div className="flex flex-wrap gap-4 justify-center md:justify-start">
                  <div className="text-center">
                    <div className="text-xl font-bold">{profile.total_memes}</div>
                    <div className="text-sm text-blue-200">Memes</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xl font-bold">{profile.total_votes_received}</div>
                    <div className="text-sm text-blue-200">Votes</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xl font-bold">#{profile.current_rank || "N/A"}</div>
                    <div className="text-sm text-blue-200">Rank</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xl font-bold">{profile.total_score}</div>
                    <div className="text-sm text-blue-200">Score</div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Profile Tabs */}
        <Tabs defaultValue="edit" className="space-y-6">
          <TabsList className="bg-white/10 border-white/20">
            <TabsTrigger value="edit" className="data-[state=active]:bg-white/20">
              <Settings className="w-4 h-4 mr-2" />
              Edit Profile
            </TabsTrigger>
            <TabsTrigger value="stats" className="data-[state=active]:bg-white/20">
              <Trophy className="w-4 h-4 mr-2" />
              Statistics
            </TabsTrigger>
          </TabsList>

          <TabsContent value="edit">
            <Card className="bg-white/10 border-white/20 text-white">
              <CardHeader>
                <CardTitle>Edit Your Profile</CardTitle>
                <CardDescription className="text-blue-200">Update your profile information</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="username">Username</Label>
                  <Input
                    id="username"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    className="bg-white/10 border-white/20 text-white placeholder:text-blue-200"
                    placeholder="Enter your username"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bio">Bio</Label>
                  <Textarea
                    id="bio"
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                    className="bg-white/10 border-white/20 text-white placeholder:text-blue-200"
                    placeholder="Tell us about yourself..."
                    rows={4}
                  />
                </div>

                <div className="flex gap-4">
                  <Button
                    onClick={handleSave}
                    disabled={saving}
                    className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
                  >
                    {saving ? "Saving..." : "Save Changes"}
                  </Button>
                  <Button
                    onClick={handleSignOut}
                    variant="outline"
                    className="border-white/20 text-white hover:bg-white/10 bg-transparent"
                  >
                    Sign Out
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="stats">
            <Card className="bg-white/10 border-white/20 text-white">
              <CardHeader>
                <CardTitle>Your Statistics</CardTitle>
                <CardDescription className="text-blue-200">Detailed breakdown of your activity</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Content Stats</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Total Memes Created</span>
                        <Badge variant="secondary">{profile.total_memes}</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span>Total Votes Received</span>
                        <Badge variant="secondary">{profile.total_votes_received}</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span>Average Votes per Meme</span>
                        <Badge variant="secondary">
                          {profile.total_memes > 0 ? Math.round(profile.total_votes_received / profile.total_memes) : 0}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Account Info</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Member Since</span>
                        <span className="text-blue-200">{new Date(profile.created_at).toLocaleDateString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Current Rank</span>
                        <Badge variant="secondary">#{profile.current_rank || "Unranked"}</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span>Total Score</span>
                        <Badge variant="secondary">{profile.total_score}</Badge>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

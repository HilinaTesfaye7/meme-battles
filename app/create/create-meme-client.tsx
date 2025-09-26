"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { TemplateBrowser } from "@/components/template-browser"
import { MemeEditor } from "@/components/meme-editor"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"

interface MemeTemplate {
  id: string
  name: string
  image_url: string
  text_positions: any[]
  category: string
  is_trending: boolean
  usage_count: number
}

export function CreateMemeClient() {
  const [selectedTemplate, setSelectedTemplate] = useState<MemeTemplate | null>(null)
  const [saving, setSaving] = useState(false)
  const router = useRouter()

  const handleSaveMeme = async (memeData: { title: string; textContent: any[] }) => {
    if (!selectedTemplate) return

    setSaving(true)
    try {
      const supabase = createClient()

      // Get current user
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error("User not authenticated")

      // For now, we'll use a placeholder image URL
      // In a real app, you'd upload the canvas image to storage
      const imageUrl = `/placeholder.svg?height=400&width=600&text=${encodeURIComponent(memeData.title)}`

      // Save meme to database
      const { error } = await supabase.from("memes").insert({
        user_id: user.id,
        template_id: selectedTemplate.id,
        title: memeData.title,
        image_url: imageUrl,
        text_content: memeData.textContent,
      })

      if (error) throw error

      // Update template usage count
      await supabase
        .from("meme_templates")
        .update({ usage_count: selectedTemplate.usage_count + 1 })
        .eq("id", selectedTemplate.id)

      router.push("/dashboard")
    } catch (error) {
      console.error("Error saving meme:", error)
      alert("Failed to save meme. Please try again.")
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    setSelectedTemplate(null)
  }

  const handleBackToBrowser = () => {
    setSelectedTemplate(null)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
      <div className="container mx-auto px-4 py-8">
        {!selectedTemplate ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h1 className="text-4xl font-bold bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
                Choose a Template
              </h1>
              <Button variant="outline" onClick={() => router.push("/dashboard")} className="bg-transparent">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Dashboard
              </Button>
            </div>
            <TemplateBrowser onSelectTemplate={setSelectedTemplate} />
          </div>
        ) : (
          <div className="space-y-6">
            <Button variant="outline" onClick={handleBackToBrowser} className="bg-transparent" disabled={saving}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Templates
            </Button>
            <MemeEditor template={selectedTemplate} onSave={handleSaveMeme} onCancel={handleCancel} />
            {saving && (
              <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                <div className="bg-card p-6 rounded-lg">
                  <div className="text-center">Saving your meme...</div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

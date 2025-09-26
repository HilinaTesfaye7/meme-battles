"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { createClient } from "@/lib/supabase/client"

interface MemeTemplate {
  id: string
  name: string
  image_url: string
  text_positions: any[]
  category: string
  is_trending: boolean
  usage_count: number
}

interface TemplateBrowserProps {
  onSelectTemplate: (template: MemeTemplate) => void
}

export function TemplateBrowser({ onSelectTemplate }: TemplateBrowserProps) {
  const [templates, setTemplates] = useState<MemeTemplate[]>([])
  const [filteredTemplates, setFilteredTemplates] = useState<MemeTemplate[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchTemplates()
  }, [])

  useEffect(() => {
    filterTemplates()
  }, [templates, searchTerm, selectedCategory])

  const fetchTemplates = async () => {
    try {
      const supabase = createClient()
      const { data, error } = await supabase
        .from("meme_templates")
        .select("*")
        .order("is_trending", { ascending: false })
        .order("usage_count", { ascending: false })

      if (error) throw error
      setTemplates(data || [])
    } catch (error) {
      console.error("Error fetching templates:", error)
    } finally {
      setLoading(false)
    }
  }

  const filterTemplates = () => {
    let filtered = templates

    if (searchTerm) {
      filtered = filtered.filter((template) => template.name.toLowerCase().includes(searchTerm.toLowerCase()))
    }

    if (selectedCategory !== "all") {
      filtered = filtered.filter((template) => template.category === selectedCategory)
    }

    setFilteredTemplates(filtered)
  }

  const categories = ["all", ...Array.from(new Set(templates.map((t) => t.category)))]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Loading templates...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4">
        <Input
          placeholder="Search templates..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1"
        />
        <div className="flex gap-2 flex-wrap">
          {categories.map((category) => (
            <Button
              key={category}
              variant={selectedCategory === category ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(category)}
              className={
                selectedCategory === category ? "bg-gradient-to-r from-yellow-400 to-orange-500 text-black" : ""
              }
            >
              {category.charAt(0).toUpperCase() + category.slice(1)}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredTemplates.map((template) => (
          <Card
            key={template.id}
            className="cursor-pointer hover:shadow-lg transition-shadow border-2 hover:border-yellow-400"
            onClick={() => onSelectTemplate(template)}
          >
            <CardContent className="p-4">
              <div className="aspect-square mb-3 overflow-hidden rounded-lg bg-muted">
                <img
                  src={template.image_url || "/placeholder.svg"}
                  alt={template.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-sm truncate">{template.name}</h3>
                  {template.is_trending && (
                    <Badge variant="secondary" className="bg-yellow-400 text-black text-xs">
                      Trending
                    </Badge>
                  )}
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="capitalize">{template.category}</span>
                  <span>{template.usage_count} uses</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredTemplates.length === 0 && (
        <div className="text-center py-12">
          <div className="text-lg text-muted-foreground">No templates found</div>
          <div className="text-sm text-muted-foreground mt-2">Try adjusting your search or category filter</div>
        </div>
      )}
    </div>
  )
}

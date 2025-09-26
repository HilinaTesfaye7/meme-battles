"use client"

import { MemeGallery } from "@/components/meme-gallery"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, Plus } from "lucide-react"
import { useRouter } from "next/navigation"

export function MemesClient() {
  const router = useRouter()

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
            Meme Gallery
          </h1>
          <div className="flex gap-2">
            <Button
              onClick={() => router.push("/create")}
              className="bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-black"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Meme
            </Button>
            <Button variant="outline" onClick={() => router.push("/dashboard")} className="bg-transparent">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Dashboard
            </Button>
          </div>
        </div>

        <Tabs defaultValue="all" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 bg-card/20 backdrop-blur">
            <TabsTrigger value="all" className="data-[state=active]:bg-yellow-400 data-[state=active]:text-black">
              All Memes
            </TabsTrigger>
            <TabsTrigger value="featured" className="data-[state=active]:bg-yellow-400 data-[state=active]:text-black">
              Featured
            </TabsTrigger>
            <TabsTrigger
              value="challenges"
              className="data-[state=active]:bg-yellow-400 data-[state=active]:text-black"
            >
              Challenge Entries
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all">
            <MemeGallery title="All Memes" showChallenge />
          </TabsContent>

          <TabsContent value="featured">
            <div className="text-center py-12">
              <div className="text-xl text-white/70">Featured memes coming soon!</div>
              <div className="text-white/50 mt-2">The best memes will be featured here</div>
            </div>
          </TabsContent>

          <TabsContent value="challenges">
            <div className="text-center py-12">
              <div className="text-xl text-white/70">Challenge entries coming soon!</div>
              <div className="text-white/50 mt-2">Memes from active challenges will appear here</div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

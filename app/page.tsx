import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import Link from "next/link"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center space-y-8">
          <div className="space-y-4">
            <h1 className="text-6xl md:text-8xl font-bold bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
              MEME BATTLES
            </h1>
            <p className="text-xl md:text-2xl text-white/90 max-w-2xl mx-auto">
              The ultimate platform for meme creators to compete, laugh, and win prizes in daily challenges
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              asChild
              size="lg"
              className="bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-black font-semibold text-lg px-8 py-6"
            >
              <Link href="/auth/signup">Join the Battle</Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="border-white/20 text-white hover:bg-white/10 text-lg px-8 py-6 bg-transparent"
            >
              <Link href="/auth/login">Sign In</Link>
            </Button>
          </div>
        </div>

        {/* Features */}
        <div className="mt-24 grid md:grid-cols-3 gap-8">
          <Card className="bg-card/20 backdrop-blur border-white/10">
            <CardContent className="p-6 text-center space-y-4">
              <div className="text-4xl">🏆</div>
              <h3 className="text-xl font-semibold text-white">Daily Challenges</h3>
              <p className="text-white/70">Compete in fresh daily challenges with unique themes and trending topics</p>
            </CardContent>
          </Card>

          <Card className="bg-card/20 backdrop-blur border-white/10">
            <CardContent className="p-6 text-center space-y-4">
              <div className="text-4xl">🎨</div>
              <h3 className="text-xl font-semibold text-white">Meme Editor</h3>
              <p className="text-white/70">Create hilarious memes with our easy-to-use editor and popular templates</p>
            </CardContent>
          </Card>

          <Card className="bg-card/20 backdrop-blur border-white/10">
            <CardContent className="p-6 text-center space-y-4">
              <div className="text-4xl">📊</div>
              <h3 className="text-xl font-semibold text-white">Leaderboards</h3>
              <p className="text-white/70">Climb the ranks and earn your place among the top meme warriors</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

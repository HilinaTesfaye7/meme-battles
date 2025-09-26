"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Slider } from "@/components/ui/slider"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface TextPosition {
  x: number
  y: number
  width: number
  height: number
  fontSize: number
  color: string
}

interface MemeTemplate {
  id: string
  name: string
  image_url: string
  text_positions: TextPosition[]
  category: string
}

interface MemeEditorProps {
  template: MemeTemplate
  onSave: (memeData: { title: string; textContent: { text: string; position: TextPosition }[] }) => void
  onCancel: () => void
}

export function MemeEditor({ template, onSave, onCancel }: MemeEditorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [textInputs, setTextInputs] = useState<string[]>(template.text_positions.map(() => ""))
  const [selectedTextIndex, setSelectedTextIndex] = useState(0)
  const [fontSize, setFontSize] = useState(template.text_positions[0]?.fontSize || 24)
  const [textColor, setTextColor] = useState(template.text_positions[0]?.color || "#FFFFFF")
  const [memeTitle, setMemeTitle] = useState("")
  const [imageLoaded, setImageLoaded] = useState(false)

  useEffect(() => {
    drawMeme()
  }, [textInputs, fontSize, textColor, selectedTextIndex, imageLoaded])

  const drawMeme = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // Load and draw background image
    const img = new Image()
    img.crossOrigin = "anonymous"
    img.onload = () => {
      canvas.width = 600
      canvas.height = (img.height / img.width) * 600

      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)

      // Draw text overlays
      template.text_positions.forEach((position, index) => {
        const text = textInputs[index] || ""
        if (!text) return

        const currentFontSize = index === selectedTextIndex ? fontSize : position.fontSize
        const currentColor = index === selectedTextIndex ? textColor : position.color

        ctx.font = `bold ${currentFontSize}px Arial`
        ctx.fillStyle = currentColor
        ctx.strokeStyle = "#000000"
        ctx.lineWidth = 2
        ctx.textAlign = "center"
        ctx.textBaseline = "middle"

        // Scale position to canvas size
        const scaledX = (position.x / 400) * canvas.width + ((position.width / 400) * canvas.width) / 2
        const scaledY = (position.y / 400) * canvas.height + ((position.height / 400) * canvas.height) / 2

        // Draw text with stroke for better visibility
        ctx.strokeText(text, scaledX, scaledY)
        ctx.fillText(text, scaledX, scaledY)
      })

      setImageLoaded(true)
    }
    img.src = template.image_url
  }

  const handleTextChange = (index: number, value: string) => {
    const newTextInputs = [...textInputs]
    newTextInputs[index] = value
    setTextInputs(newTextInputs)
  }

  const handleSave = () => {
    if (!memeTitle.trim()) {
      alert("Please enter a title for your meme")
      return
    }

    const canvas = canvasRef.current
    if (!canvas) return

    // Convert canvas to blob and create meme data
    canvas.toBlob((blob) => {
      if (blob) {
        const textContent = template.text_positions.map((position, index) => ({
          text: textInputs[index] || "",
          position: {
            ...position,
            fontSize: index === selectedTextIndex ? fontSize : position.fontSize,
            color: index === selectedTextIndex ? textColor : position.color,
          },
        }))

        onSave({
          title: memeTitle,
          textContent,
        })
      }
    }, "image/png")
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
          Meme Editor
        </h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            className="bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-black"
          >
            Save Meme
          </Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Canvas Area */}
        <Card>
          <CardHeader>
            <CardTitle>Preview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex justify-center">
              <canvas
                ref={canvasRef}
                className="max-w-full h-auto border border-border rounded-lg shadow-lg"
                style={{ maxHeight: "500px" }}
              />
            </div>
          </CardContent>
        </Card>

        {/* Controls */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Meme Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="title">Meme Title</Label>
                <Input
                  id="title"
                  placeholder="Enter a catchy title..."
                  value={memeTitle}
                  onChange={(e) => setMemeTitle(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Text Content</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {template.text_positions.map((position, index) => (
                <div key={index} className="space-y-2">
                  <Label htmlFor={`text-${index}`}>Text {index + 1}</Label>
                  <Input
                    id={`text-${index}`}
                    placeholder={`Enter text for position ${index + 1}...`}
                    value={textInputs[index]}
                    onChange={(e) => handleTextChange(index, e.target.value)}
                    onFocus={() => setSelectedTextIndex(index)}
                    className={selectedTextIndex === index ? "ring-2 ring-yellow-400" : ""}
                  />
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Text Styling</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Font Size: {fontSize}px</Label>
                <Slider
                  value={[fontSize]}
                  onValueChange={(value) => setFontSize(value[0])}
                  min={12}
                  max={72}
                  step={2}
                  className="mt-2"
                />
              </div>

              <div>
                <Label htmlFor="textColor">Text Color</Label>
                <Select value={textColor} onValueChange={setTextColor}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="#FFFFFF">White</SelectItem>
                    <SelectItem value="#000000">Black</SelectItem>
                    <SelectItem value="#FF0000">Red</SelectItem>
                    <SelectItem value="#00FF00">Green</SelectItem>
                    <SelectItem value="#0000FF">Blue</SelectItem>
                    <SelectItem value="#FFFF00">Yellow</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="text-sm text-muted-foreground">
                Click on a text input above to style that specific text
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

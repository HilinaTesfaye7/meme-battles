export function createBrowserClient() {
  // Simple client creation without complex imports
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://your-project.supabase.co"
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "your-anon-key"

  // Mock template data that matches the seeded data structure
  const mockTemplates = [
    {
      id: "1",
      name: "Drake Pointing",
      image_url: "/placeholder.svg?height=400&width=400&text=Drake+Pointing",
      text_positions: [
        { x: 10, y: 50, width: 200, height: 60, fontSize: 24, color: "#000000" },
        { x: 10, y: 250, width: 200, height: 60, fontSize: 24, color: "#000000" },
      ],
      category: "reaction",
      is_trending: true,
      usage_count: 150,
    },
    {
      id: "2",
      name: "Distracted Boyfriend",
      image_url: "/placeholder.svg?height=400&width=600&text=Distracted+Boyfriend",
      text_positions: [
        { x: 50, y: 20, width: 150, height: 40, fontSize: 18, color: "#000000" },
        { x: 250, y: 20, width: 150, height: 40, fontSize: 18, color: "#000000" },
        { x: 450, y: 20, width: 150, height: 40, fontSize: 18, color: "#000000" },
      ],
      category: "reaction",
      is_trending: true,
      usage_count: 200,
    },
    {
      id: "3",
      name: "Woman Yelling at Cat",
      image_url: "/placeholder.svg?height=400&width=600&text=Woman+Yelling+at+Cat",
      text_positions: [
        { x: 50, y: 50, width: 200, height: 60, fontSize: 20, color: "#000000" },
        { x: 350, y: 50, width: 200, height: 60, fontSize: 20, color: "#000000" },
      ],
      category: "reaction",
      is_trending: true,
      usage_count: 180,
    },
    {
      id: "4",
      name: "This is Fine",
      image_url: "/placeholder.svg?height=400&width=400&text=This+is+Fine",
      text_positions: [{ x: 50, y: 350, width: 300, height: 40, fontSize: 18, color: "#000000" }],
      category: "situation",
      is_trending: false,
      usage_count: 95,
    },
    {
      id: "5",
      name: "Expanding Brain",
      image_url: "/placeholder.svg?height=600&width=400&text=Expanding+Brain",
      text_positions: [
        { x: 50, y: 50, width: 300, height: 30, fontSize: 16, color: "#000000" },
        { x: 50, y: 200, width: 300, height: 30, fontSize: 16, color: "#000000" },
        { x: 50, y: 350, width: 300, height: 30, fontSize: 16, color: "#000000" },
        { x: 50, y: 500, width: 300, height: 30, fontSize: 16, color: "#000000" },
      ],
      category: "progression",
      is_trending: false,
      usage_count: 75,
    },
  ]

  // Create a query builder that supports chaining
  const createQueryBuilder = (table: string, data: any[] = []) => {
    let currentData = data
    let selectedFields = "*"

    const queryBuilder = {
      select: (fields = "*") => {
        selectedFields = fields
        return queryBuilder
      },
      order: (field: string, options: { ascending?: boolean } = {}) => {
        const ascending = options.ascending !== false
        currentData = [...currentData].sort((a, b) => {
          const aVal = a[field]
          const bVal = b[field]
          if (ascending) {
            return aVal > bVal ? 1 : aVal < bVal ? -1 : 0
          } else {
            return aVal < bVal ? 1 : aVal > bVal ? -1 : 0
          }
        })
        return queryBuilder
      },
      eq: (field: string, value: any) => {
        currentData = currentData.filter((item) => item[field] === value)
        return queryBuilder
      },
      not: (field: string, operator: string, value: any) => {
        if (operator === "eq") {
          currentData = currentData.filter((item) => item[field] !== value)
        }
        return queryBuilder
      },
      single: async () => {
        return { data: currentData[0] || null, error: null }
      },
      then: async (resolve: any) => {
        // This allows the query builder to be awaited directly
        const result = { data: currentData, error: null }
        return resolve(result)
      },
    }

    return queryBuilder
  }

  // Mock client that simulates authentication state
  return {
    auth: {
      signInWithPassword: async (credentials: any) => {
        console.log("[v0] Mock sign in with:", credentials.email)

        // Simulate successful login by storing user in localStorage
        const mockUser = {
          id: "mock-user-1",
          email: credentials.email,
          user_metadata: { full_name: "Demo User" },
        }

        if (typeof window !== "undefined") {
          localStorage.setItem("supabase-auth-user", JSON.stringify(mockUser))
          localStorage.setItem("supabase-auth-token", "mock-token-123")
        }

        return { data: { user: mockUser }, error: null }
      },
      signUp: async (credentials: any) => {
        console.log("[v0] Mock sign up with:", credentials.email)

        const mockUser = {
          id: "mock-user-1",
          email: credentials.email,
          user_metadata: credentials.options?.data || {},
        }

        if (typeof window !== "undefined") {
          localStorage.setItem("supabase-auth-user", JSON.stringify(mockUser))
          localStorage.setItem("supabase-auth-token", "mock-token-123")
        }

        return { data: { user: mockUser }, error: null }
      },
      signOut: async () => {
        console.log("[v0] Mock sign out")

        if (typeof window !== "undefined") {
          localStorage.removeItem("supabase-auth-user")
          localStorage.removeItem("supabase-auth-token")
        }

        return { error: null }
      },
      getUser: async () => {
        console.log("[v0] Mock get user")

        if (typeof window !== "undefined") {
          const storedUser = localStorage.getItem("supabase-auth-user")
          const authToken = localStorage.getItem("supabase-auth-token")

          if (storedUser && authToken) {
            try {
              const user = JSON.parse(storedUser)
              console.log("[v0] Found authenticated user:", user.email)
              return { data: { user }, error: null }
            } catch (e) {
              console.log("[v0] Error parsing stored user, clearing auth")
              localStorage.removeItem("supabase-auth-user")
              localStorage.removeItem("supabase-auth-token")
            }
          }
        }

        console.log("[v0] No authenticated user found")
        return { data: { user: null }, error: null }
      },
    },
    from: (table: string) => {
      // Return appropriate mock data based on table name
      switch (table) {
        case "meme_templates":
          const templatesBuilder = createQueryBuilder(table, mockTemplates)
          templatesBuilder.update = (data: any) => ({
            eq: (field: string, value: any) => ({
              then: async (resolve: any) => {
                console.log("[v0] Mock update template:", field, value, data)
                return resolve({ data: null, error: null })
              },
            }),
          })
          return templatesBuilder
        case "memes":
          const memesBuilder = createQueryBuilder(table, [])
          memesBuilder.insert = async (data: any) => {
            console.log("[v0] Mock insert meme:", data)
            // Simulate successful insert
            return { data: { id: "mock-meme-" + Date.now(), ...data }, error: null }
          }
          return memesBuilder
        case "users":
          return createQueryBuilder(table, [])
        default:
          return createQueryBuilder(table, [])
      }
    },
  }
}

// Keep the old export for backward compatibility
export function createClient() {
  return createBrowserClient()
}

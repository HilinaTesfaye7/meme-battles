export async function createServerClient() {
  // Simple server client creation
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://your-project.supabase.co"
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "your-anon-key"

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

  // Mock server client that simulates checking authentication
  return {
    auth: {
      getUser: async () => {
        console.log("[v0] Mock server get user")

        // In a real app, this would check cookies/headers
        // For demo purposes, we'll simulate a logged-in user if certain conditions are met
        // This is a simplified simulation - in production you'd check actual session tokens

        // Simulate that user is logged in for demo purposes
        // You can modify this logic as needed for testing
        const mockUser = {
          id: "mock-user-1",
          email: "demo@memebattles.com",
          user_metadata: { full_name: "Demo User" },
        }

        // For now, always return a user to allow dashboard access
        // In production, this would validate actual session tokens
        return { data: { user: mockUser }, error: null }
      },
    },
    from: (table: string) => {
      // Return empty query builder for server-side operations
      return createQueryBuilder(table, [])
    },
  }
}

export async function createClient() {
  return createServerClient()
}

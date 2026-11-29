import { createBrowserClient } from "@supabase/ssr"

let browserClient: ReturnType<typeof createBrowserClient> | undefined

export function createClient() {
  if (!browserClient) {
    browserClient = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        // Secure cookies in production; not in dev, so localhost still works.
        cookieOptions: { secure: process.env.NODE_ENV === "production" },
      },
    )
  }
  return browserClient
}

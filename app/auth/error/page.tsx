import type { Metadata } from "next"
import Link from "next/link"
import { AuthCard } from "@/components/auth/auth-card"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = { title: "Sign-in problem — BinWise" }

export default function AuthErrorPage() {
  return (
    <AuthCard
      title="That link didn't work"
      description="The confirmation link may have expired or already been used. Try logging in, or sign up again for a new link."
    >
      <Button asChild className="w-full">
        <Link href="/auth/login">Go to log in</Link>
      </Button>
    </AuthCard>
  )
}

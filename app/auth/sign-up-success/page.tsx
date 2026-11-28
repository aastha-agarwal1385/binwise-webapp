import type { Metadata } from "next"
import Link from "next/link"
import { MailCheck } from "lucide-react"
import { AuthCard } from "@/components/auth/auth-card"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = { title: "Check your email — BinWise" }

export default function SignUpSuccessPage() {
  return (
    <AuthCard
      title="Check your email"
      description="If this address can be registered, we've sent a confirmation link. Open it to activate your account, then log in."
    >
      <div className="flex items-center gap-3 rounded-lg bg-muted px-3 py-3 text-sm text-muted-foreground">
        <MailCheck className="size-5 shrink-0 text-primary" aria-hidden />
        {"Can't find it? Check your spam folder."}
      </div>
      <Button asChild variant="outline" className="w-full">
        <Link href="/auth/login">Go to log in</Link>
      </Button>
    </AuthCard>
  )
}

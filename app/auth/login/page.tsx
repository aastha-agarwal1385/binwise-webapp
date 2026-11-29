import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { AuthCard } from "@/components/auth/auth-card"
import { GuestForm, LoginForm } from "@/components/auth/auth-forms"
import { getAccount } from "@/lib/auth/account"
import { safeNextPath } from "@/lib/auth/safe-redirect"

export const metadata: Metadata = { title: "Log in — BinWise" }

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = safeNextPath((await searchParams).next)
  const account = await getAccount()
  if (account && !account.isAnonymous) redirect(next)

  const signUpHref = next === "/" ? "/auth/sign-up" : `/auth/sign-up?next=${encodeURIComponent(next)}`

  return (
    <AuthCard
      title="Log in to BinWise"
      description="Track your reports and Eco Points across devices."
      footer={
        <>
          New here?{" "}
          <Link href={signUpHref} className="font-medium text-primary underline-offset-4 hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <LoginForm next={next} />
      {!account && (
        <>
          <div className="flex items-center gap-3 text-xs text-muted-foreground" aria-hidden>
            <span className="h-px flex-1 bg-border" />
            or
            <span className="h-px flex-1 bg-border" />
          </div>
          <GuestForm next={next} />
        </>
      )}
    </AuthCard>
  )
}

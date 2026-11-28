import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { AuthCard } from "@/components/auth/auth-card"
import { SignUpForm } from "@/components/auth/auth-forms"
import { getAccount } from "@/lib/auth/account"
import { safeNextPath } from "@/lib/auth/safe-redirect"

export const metadata: Metadata = { title: "Create account — BinWise" }

export default async function SignUpPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = safeNextPath((await searchParams).next)
  const account = await getAccount()
  if (account && !account.isAnonymous) redirect(next)

  const loginHref = next === "/" ? "/auth/login" : `/auth/login?next=${encodeURIComponent(next)}`

  return (
    <AuthCard
      title="Create your BinWise account"
      description="Every new account starts as a Citizen."
      footer={
        <>
          Already registered?{" "}
          <Link href={loginHref} className="font-medium text-primary underline-offset-4 hover:underline">
            Log in
          </Link>
        </>
      }
    >
      {account?.isAnonymous && (
        <p className="rounded-lg bg-muted px-3 py-2 text-sm leading-relaxed text-muted-foreground">
          {"You're using a guest session. Creating an account starts a new, separate account; reports made as a guest are not transferred."}
        </p>
      )}
      <SignUpForm next={next} />
    </AuthCard>
  )
}

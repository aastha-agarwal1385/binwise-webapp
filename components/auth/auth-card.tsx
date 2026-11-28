import Link from "next/link"
import { Leaf } from "lucide-react"

export function AuthCard({
  title,
  description,
  children,
  footer,
}: {
  title: string
  description: string
  children: React.ReactNode
  footer?: React.ReactNode
}) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-4 py-10">
      <Link href="/" className="flex items-center gap-2 rounded-lg" aria-label="Back to BinWise">
        <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-lime">
          <Leaf className="size-5" aria-hidden />
        </span>
        <span className="font-display text-lg font-semibold tracking-tight">BinWise</span>
      </Link>

      <section className="flex w-full max-w-sm flex-col gap-6 rounded-2xl border bg-card p-6 shadow-sm md:p-8">
        <header className="flex flex-col gap-1">
          <h1 className="font-display text-2xl font-semibold tracking-tight text-balance">{title}</h1>
          <p className="text-sm leading-relaxed text-muted-foreground text-pretty">{description}</p>
        </header>
        {children}
      </section>

      {footer && <div className="text-sm text-muted-foreground">{footer}</div>}
    </main>
  )
}

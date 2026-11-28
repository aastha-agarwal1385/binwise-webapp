"use client"

import { useState } from "react"
import { Building2, HardHat, Info, Leaf, ShieldCheck, User } from "lucide-react"
import { cn } from "@/lib/utils"
import { useBinWise } from "@/lib/binwise/store"
import type { Role } from "@/lib/binwise/types"
import { CitizenHome } from "./citizen/citizen-home"
import { ReportForm } from "./citizen/report-form"
import { TrackReport } from "./citizen/track-report"
import { Donations } from "./donations"
import { EcoChampions } from "./eco-champions"
import { CommunityImpact } from "./community-impact"
import { AuthorityDashboard } from "./authority/authority-dashboard"
import { WorkerDashboard } from "./worker-dashboard"
import { AdminDashboard } from "./admin-dashboard"
import { AccountMenu } from "./account-menu"
import type { Account } from "@/lib/auth/types"

export type View = "home" | "report" | "track" | "donate" | "eco" | "impact" | "authority" | "worker" | "admin"

const ROLES: { id: Role; label: string; icon: typeof User; home: View }[] = [
  { id: "citizen", label: "Citizen", icon: User, home: "home" },
  { id: "authority", label: "Municipal Authority", icon: Building2, home: "authority" },
  { id: "worker", label: "Field Worker", icon: HardHat, home: "worker" },
  { id: "admin", label: "Administrator", icon: ShieldCheck, home: "admin" },
]

const NAV: Record<Role, { view: View; label: string }[]> = {
  citizen: [
    { view: "home", label: "Dashboard" },
    { view: "report", label: "Report Waste" },
    { view: "track", label: "Track Report" },
    { view: "donate", label: "Donate & Recycle" },
    { view: "eco", label: "Eco Champions" },
    { view: "impact", label: "Community Impact" },
  ],
  authority: [
    { view: "authority", label: "Reports Dashboard" },
    { view: "impact", label: "Community Impact" },
  ],
  worker: [{ view: "worker", label: "My Tasks" }],
  admin: [
    { view: "admin", label: "Platform Overview" },
    { view: "donate", label: "Donation Listings" },
    { view: "impact", label: "Community Impact" },
  ],
}

export function AppShell({ account }: { account: Account | null }) {
  const { ready } = useBinWise()
  const [role, setRole] = useState<Role>("citizen")
  const [view, setView] = useState<View>("home")
  const [trackId, setTrackId] = useState("")

  const navigate = (next: View, id?: string) => {
    if (id !== undefined) setTrackId(id)
    setView(next)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const switchRole = (next: Role) => {
    setRole(next)
    setView(ROLES.find((r) => r.id === next)!.home)
  }

  return (
    <div className="flex min-h-screen flex-col">
      <div className="bg-primary text-primary-foreground">
        <p className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-4 py-2 text-center text-xs font-medium md:text-sm">
          <Info className="size-4 shrink-0" aria-hidden />
          Demonstration Mode — Data shown in this prototype is illustrative.
        </p>
      </div>

      <header className="sticky top-0 z-30 border-b bg-card/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => navigate(ROLES.find((r) => r.id === role)!.home)}
              className="flex items-center gap-2 rounded-lg"
              aria-label="BinWise home"
            >
              <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-lime">
                <Leaf className="size-5" aria-hidden />
              </span>
              <span className="flex flex-col items-start leading-tight">
                <span className="font-display text-lg font-semibold tracking-tight">BinWise</span>
                <span className="text-[11px] text-muted-foreground">Smart waste, accountable cities</span>
              </span>
            </button>
            <div className="lg:hidden">
              <AccountMenu account={account} />
            </div>
          </div>

          <div className="flex items-end gap-4">
          <div className="flex min-w-0 flex-col gap-1">
            <span id="role-label" className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              Demo role
            </span>
            <div role="radiogroup" aria-labelledby="role-label" className="flex gap-1 overflow-x-auto rounded-xl bg-muted p-1">
              {ROLES.map((r) => {
                const Icon = r.icon
                const active = role === r.id
                return (
                  <button
                    key={r.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => switchRole(r.id)}
                    className={cn(
                      "flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
                      active ? "bg-card text-primary shadow-sm" : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <Icon className="size-4" aria-hidden />
                    {r.label}
                  </button>
                )
              })}
            </div>
          </div>
            <div className="hidden pb-1 lg:block">
              <AccountMenu account={account} />
            </div>
          </div>
        </div>

        <nav aria-label="Section navigation" className="border-t">
          <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4">
            {NAV[role].map((item) => (
              <button
                key={item.view}
                type="button"
                onClick={() => navigate(item.view)}
                aria-current={view === item.view ? "page" : undefined}
                className={cn(
                  "shrink-0 border-b-2 px-3 py-3 text-sm font-medium transition-colors",
                  view === item.view
                    ? "border-fresh text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground",
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 md:py-10">
        {!ready ? (
          <div className="flex flex-col gap-4" aria-busy="true" aria-label="Loading demo data">
            <div className="h-8 w-64 animate-pulse rounded-lg bg-muted" />
            <div className="grid gap-4 md:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-32 animate-pulse rounded-2xl bg-muted" />
              ))}
            </div>
          </div>
        ) : (
          <>
            {view === "home" && <CitizenHome navigate={navigate} />}
            {view === "report" && <ReportForm navigate={navigate} />}
            {view === "track" && <TrackReport initialId={trackId} key={trackId} />}
            {view === "donate" && <Donations defaultPerspective={role === "admin" ? "org" : "citizen"} />}
            {view === "eco" && <EcoChampions />}
            {view === "impact" && <CommunityImpact />}
            {view === "authority" && <AuthorityDashboard />}
            {view === "worker" && <WorkerDashboard />}
            {view === "admin" && <AdminDashboard />}
          </>
        )}
      </main>

      <footer className="border-t bg-card">
        <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-6 text-xs leading-relaxed text-muted-foreground md:flex-row md:justify-between">
          <span>BinWise prototype · Built for demonstration to the startup jury.</span>
          <span>No live AI, GPS, municipal integration or partner network is connected in this demo.</span>
        </div>
      </footer>
    </div>
  )
}

"use client"

import { ArrowRight, Camera, CheckCircle2, ClipboardList, Gift, Search, Sprout } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { useBinWise } from "@/lib/binwise/store"
import { CITIZEN_NAME } from "@/lib/binwise/seed"
import { formatDate, getLevel } from "@/lib/binwise/helpers"
import { EmptyState, StatusBadge } from "../shared"
import type { View } from "../app-shell"

export function CitizenHome({ navigate }: { navigate: (v: View, id?: string) => void }) {
  const { state, totalPoints } = useBinWise()
  const myReports = state.reports.filter((r) => state.myReportIds.includes(r.id))
  const level = getLevel(totalPoints)
  const resolved = state.reports.filter((r) => r.status === "Resolved").length
  const active = state.reports.filter((r) => !["Resolved", "Rejected"].includes(r.status)).length
  const donationsDone = state.donations.filter((d) => d.status === "Completed" || d.status === "Collected").length

  const actions = [
    { label: "Report Waste", desc: "Photograph a waste spot and send it to your ward.", icon: Camera, view: "report" as View },
    { label: "Track My Report", desc: "Follow any report using its Report ID.", icon: Search, view: "track" as View },
    { label: "Donate or Recycle", desc: "List reusable items for NGOs and recyclers.", icon: Gift, view: "donate" as View },
  ]

  return (
    <div className="flex flex-col gap-8">
      <section className="grid gap-4 lg:grid-cols-3">
        <div className="flex flex-col justify-between gap-6 rounded-3xl bg-primary p-6 text-primary-foreground md:p-8 lg:col-span-2">
          <div className="flex flex-col gap-2">
            <p className="text-sm text-primary-foreground/75">Namaste, {CITIZEN_NAME.split(" ")[0]}</p>
            <h1 className="font-display text-3xl font-semibold tracking-tight text-balance md:text-4xl">
              Spotted waste in your neighbourhood? Report it in under a minute.
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-primary-foreground/80">
              Every report is routed to the municipal ward team, assigned to a field worker and closed only after
              photo proof is verified.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button onClick={() => navigate("report")} className="bg-lime text-foreground hover:bg-lime/90">
              <Camera aria-hidden /> Report waste
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate("track")}
              className="border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
            >
              Track a report
            </Button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate("eco")}
          className="flex flex-col gap-4 rounded-3xl border bg-card p-6 text-left shadow-sm transition-shadow hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-muted-foreground">Your Eco Points</span>
            <Sprout className="size-5 text-fresh" aria-hidden />
          </div>
          <span className="font-display text-5xl font-semibold tabular-nums text-primary">{totalPoints}</span>
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">{level.current.name}</span>
              {level.next && (
                <span className="text-xs text-muted-foreground">
                  {level.next.min - totalPoints} pts to {level.next.name}
                </span>
              )}
            </div>
            <Progress value={level.progress} aria-label="Progress to next level" />
          </div>
          <span className="mt-auto flex items-center gap-1 text-sm font-medium text-fresh">
            View Eco Champions <ArrowRight className="size-4" aria-hidden />
          </span>
        </button>
      </section>

      <section aria-labelledby="quick-actions" className="flex flex-col gap-3">
        <h2 id="quick-actions" className="font-display text-lg font-semibold">
          Quick actions
        </h2>
        <div className="grid gap-3 md:grid-cols-3">
          {actions.map((a) => (
            <button
              key={a.label}
              type="button"
              onClick={() => navigate(a.view)}
              className="group flex items-start gap-4 rounded-2xl border bg-card p-5 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-fresh/50 hover:shadow-md"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                <a.icon className="size-5" aria-hidden />
              </span>
              <span className="flex flex-col gap-1">
                <span className="font-medium">{a.label}</span>
                <span className="text-sm leading-relaxed text-muted-foreground">{a.desc}</span>
              </span>
            </button>
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <section aria-labelledby="recent-reports" className="flex flex-col gap-3 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 id="recent-reports" className="font-display text-lg font-semibold">
              My recent reports
            </h2>
            <span className="text-sm text-muted-foreground">{myReports.length} total</span>
          </div>
          {myReports.length === 0 ? (
            <EmptyState
              icon={<ClipboardList className="size-6" />}
              title="No reports yet"
              description="Reports you submit while signed in as a citizen will appear here."
            />
          ) : (
            <ul className="flex flex-col divide-y overflow-hidden rounded-2xl border bg-card shadow-sm">
              {myReports.slice(0, 5).map((r) => (
                <li key={r.id}>
                  <button
                    type="button"
                    onClick={() => navigate("track", r.id)}
                    className="flex w-full items-center gap-4 p-4 text-left transition-colors hover:bg-muted/60"
                  >
                    <img src={r.photo || "/placeholder.svg"} alt="" className="size-14 shrink-0 rounded-xl object-cover" />
                    <span className="flex min-w-0 flex-1 flex-col gap-1">
                      <span className="font-mono text-xs text-muted-foreground">{r.id}</span>
                      <span className="truncate text-sm font-medium">
                        {r.category} · {r.location}
                      </span>
                      <span className="text-xs text-muted-foreground">Reported {formatDate(r.createdAt)}</span>
                    </span>
                    <StatusBadge status={r.status} className="hidden sm:inline-flex" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="community" className="flex flex-col gap-3">
          <h2 id="community" className="font-display text-lg font-semibold">
            Community snapshot
          </h2>
          <div className="flex flex-col gap-4 rounded-2xl border bg-card p-5 shadow-sm">
            {[
              { label: "Reports on platform", value: state.reports.length },
              { label: "Active reports in progress", value: active },
              { label: "Reports resolved", value: resolved },
              { label: "Items donated or collected", value: donationsDone },
            ].map((s) => (
              <div key={s.label} className="flex items-center justify-between gap-2">
                <span className="text-sm text-muted-foreground">{s.label}</span>
                <span className="font-display text-lg font-semibold tabular-nums">{s.value}</span>
              </div>
            ))}
            <p className="flex items-start gap-2 border-t pt-4 text-xs leading-relaxed text-muted-foreground">
              <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-fresh" aria-hidden />
              Counted from reports and listings stored in this demo, including illustrative sample records.
            </p>
            <Button variant="outline" onClick={() => navigate("impact")}>
              See community impact
            </Button>
          </div>
        </section>
      </div>
    </div>
  )
}

"use client"

import { Award, Camera, CheckCircle2, Gift, Lock, Recycle, ShieldCheck, Trophy, Users } from "lucide-react"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import { POINT_RULES, useBinWise } from "@/lib/binwise/store"
import { CITIZEN_NAME } from "@/lib/binwise/seed"
import { LEVELS, formatDate, getLevel } from "@/lib/binwise/helpers"
import { PageHeader } from "./shared"

const ILLUSTRATIVE_LEADERS = [
  { name: "Priya Singh", ward: "Doranda", points: 420 },
  { name: "Mohammed Faiz", ward: "Hindpiri", points: 310 },
  { name: "Kavita Munda", ward: "Kanke Road", points: 265 },
  { name: "Rohit Mahto", ward: "Bariatu", points: 140 },
  { name: "Neha Gupta", ward: "Harmu", points: 85 },
]

const ILLUSTRATIVE_MILESTONES = [
  { label: "Ward 12 · 100 waste spots cleared", current: 72, goal: 100 },
  { label: "Ranchi · 500 items donated", current: 318, goal: 500 },
]

export function EcoChampions() {
  const { state, totalPoints } = useBinWise()
  const level = getLevel(totalPoints)
  const myReports = state.reports.filter((r) => state.myReportIds.includes(r.id))
  const myDonations = state.donations.filter((d) => d.isOwnListing)
  const weekAgo = Date.now() - 7 * 86400000
  const keys = state.points.map((p) => p.key)

  const badges = [
    { name: "First Report", desc: "Submit your first waste report", icon: Camera, earned: myReports.length >= 1 },
    { name: "Verified Reporter", desc: "Get a report verified by the ward", icon: ShieldCheck, earned: keys.some((k) => k.startsWith("report-verified")) },
    { name: "Clean Street Hero", desc: "Get a report fully resolved", icon: CheckCircle2, earned: keys.some((k) => k.startsWith("report-resolved")) },
    { name: "Neighbourhood Watch", desc: "Submit 5 waste reports", icon: Users, earned: myReports.length >= 5 },
    { name: "Generous Giver", desc: "List an item for donation", icon: Gift, earned: myDonations.length >= 1 },
    { name: "Circular Champion", desc: "Complete a donation handover", icon: Recycle, earned: keys.some((k) => k.startsWith("donation-completed")) },
  ]

  const challenges = [
    { label: "Report 3 waste spots this week", current: myReports.filter((r) => Date.parse(r.createdAt) > weekAgo).length, goal: 3 },
    {
      label: "Get 2 reports verified this week",
      current: state.points.filter((p) => p.key.startsWith("report-verified") && Date.parse(p.at) > weekAgo).length,
      goal: 2,
    },
    { label: "List 1 reusable item this week", current: myDonations.filter((d) => Date.parse(d.createdAt) > weekAgo).length, goal: 1 },
  ]

  const leaderboard = [...ILLUSTRATIVE_LEADERS, { name: `${CITIZEN_NAME} (you)`, ward: "Lalpur", points: totalPoints, you: true }].sort(
    (a, b) => b.points - a.points,
  )

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Eco Champions"
        title="Points for real, verified impact"
        description={`Points are awarded only after an action is confirmed: +${POINT_RULES.reportVerified} when a report is verified, +${POINT_RULES.reportResolved} when it is resolved, +${POINT_RULES.donationCompleted} when a donation is completed. Guest reports do not earn points.`}
      />

      <section className="grid gap-4 lg:grid-cols-3">
        <div className="flex flex-col gap-5 rounded-3xl bg-primary p-6 text-primary-foreground lg:col-span-2">
          <div className="flex items-center gap-4">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-lime text-foreground">
              <Trophy className="size-7" aria-hidden />
            </span>
            <div className="flex flex-col">
              <span className="text-sm text-primary-foreground/75">Current level</span>
              <span className="font-display text-2xl font-semibold">{level.current.name}</span>
            </div>
            <span className="ml-auto text-right">
              <span className="block font-display text-4xl font-semibold tabular-nums">{totalPoints}</span>
              <span className="text-xs text-primary-foreground/75">Eco Points</span>
            </span>
          </div>
          <div className="flex flex-col gap-2">
            <div className="h-2.5 overflow-hidden rounded-full bg-primary-foreground/20">
              <div className="h-full rounded-full bg-lime transition-all" style={{ width: `${level.progress}%` }} />
            </div>
            <p className="text-sm text-primary-foreground/80">
              {level.next ? `${level.next.min - totalPoints} points to reach ${level.next.name}` : "Highest level reached"}
            </p>
          </div>
          <ol className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {LEVELS.map((l, i) => (
              <li
                key={l.name}
                className={cn(
                  "flex flex-col gap-0.5 rounded-xl p-2 text-xs",
                  i <= level.index ? "bg-primary-foreground/15" : "bg-primary-foreground/5 text-primary-foreground/60",
                )}
              >
                <span className="font-medium leading-tight">{l.name}</span>
                <span className="tabular-nums">{l.min}+</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="flex flex-col gap-3 rounded-3xl border bg-card p-6 shadow-sm">
          <h2 className="font-display font-semibold">Points history</h2>
          {state.points.length === 0 ? (
            <p className="text-sm text-muted-foreground">No points yet.</p>
          ) : (
            <ul className="flex max-h-64 flex-col gap-3 overflow-y-auto">
              {[...state.points].reverse().map((p) => (
                <li key={p.key} className="flex items-center justify-between gap-2 text-sm">
                  <span className="flex flex-col">
                    <span>{p.label}</span>
                    <span className="font-mono text-xs text-muted-foreground">
                      {p.key.split(":")[1]} · {formatDate(p.at)}
                    </span>
                  </span>
                  <span className="font-medium text-fresh tabular-nums">+{p.points}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="badges">
        <h2 id="badges" className="font-display text-lg font-semibold">
          Badges
        </h2>
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          {badges.map((b) => (
            <li
              key={b.name}
              className={cn("flex flex-col items-center gap-2 rounded-2xl border p-4 text-center", b.earned ? "bg-card shadow-sm" : "bg-muted/50")}
            >
              <span
                className={cn(
                  "flex size-12 items-center justify-center rounded-full",
                  b.earned ? "bg-lime text-foreground" : "bg-muted text-muted-foreground",
                )}
              >
                {b.earned ? <b.icon className="size-5" aria-hidden /> : <Lock className="size-4" aria-hidden />}
              </span>
              <span className="text-sm font-medium">{b.name}</span>
              <span className="text-xs leading-relaxed text-muted-foreground">{b.desc}</span>
              <span className="sr-only">{b.earned ? "Earned" : "Not yet earned"}</span>
            </li>
          ))}
        </ul>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="flex flex-col gap-3 rounded-2xl border bg-card p-5 shadow-sm" aria-labelledby="challenges">
          <h2 id="challenges" className="font-display text-lg font-semibold">
            Weekly challenges
          </h2>
          <ul className="flex flex-col gap-4">
            {challenges.map((c) => {
              const done = c.current >= c.goal
              return (
                <li key={c.label} className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="flex items-center gap-2">
                      {done && <CheckCircle2 className="size-4 text-fresh" aria-hidden />}
                      {c.label}
                    </span>
                    <span className="tabular-nums text-muted-foreground">
                      {Math.min(c.current, c.goal)}/{c.goal}
                    </span>
                  </div>
                  <Progress value={(Math.min(c.current, c.goal) / c.goal) * 100} aria-label={c.label} />
                </li>
              )
            })}
          </ul>
          <p className="text-xs text-muted-foreground">Progress is calculated from your own actions in this demo over the last 7 days.</p>
        </section>

        <section className="flex flex-col gap-3 rounded-2xl border bg-card p-5 shadow-sm" aria-labelledby="leaderboard">
          <div className="flex items-center justify-between">
            <h2 id="leaderboard" className="font-display text-lg font-semibold">
              Ranchi leaderboard
            </h2>
            <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">Illustrative</span>
          </div>
          <ol className="flex flex-col">
            {leaderboard.map((l, i) => (
              <li
                key={l.name}
                className={cn("flex items-center gap-3 rounded-xl px-3 py-2.5", "you" in l && "bg-secondary font-medium")}
              >
                <span className="w-5 text-sm tabular-nums text-muted-foreground">{i + 1}</span>
                {i === 0 && <Award className="size-4 text-fresh" aria-label="Top contributor" />}
                <span className="flex flex-1 flex-col">
                  <span className="text-sm">{l.name}</span>
                  <span className="text-xs text-muted-foreground">{l.ward}</span>
                </span>
                <span className="text-sm tabular-nums">{l.points}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <section className="flex flex-col gap-3" aria-labelledby="milestones">
        <div className="flex items-center gap-2">
          <h2 id="milestones" className="font-display text-lg font-semibold">
            Community milestones
          </h2>
          <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">Illustrative targets</span>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {ILLUSTRATIVE_MILESTONES.map((m) => (
            <div key={m.label} className="flex flex-col gap-2 rounded-2xl border bg-card p-5 shadow-sm">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">{m.label}</span>
                <span className="tabular-nums text-muted-foreground">
                  {m.current}/{m.goal}
                </span>
              </div>
              <Progress value={(m.current / m.goal) * 100} aria-label={m.label} />
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

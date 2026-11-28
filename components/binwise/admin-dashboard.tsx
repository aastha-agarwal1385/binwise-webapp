"use client"

import { RotateCcw } from "lucide-react"
import { toast } from "sonner"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { useBinWise } from "@/lib/binwise/store"
import { WORKERS } from "@/lib/binwise/seed"
import { formatDateTime } from "@/lib/binwise/helpers"
import { REPORT_FLOW } from "@/lib/binwise/types"
import { PageHeader, StatCard, StatusBadge } from "./shared"

const ROLE_LABEL = { citizen: "Citizen", authority: "Authority", worker: "Worker", admin: "Admin" } as const

export function AdminDashboard() {
  const { state, resetDemo, totalPoints } = useBinWise()
  const statuses = [...REPORT_FLOW, "Rejected" as const]

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Administrator"
        title="Platform overview"
        description="Monitor the full report pipeline, field worker load and recent activity across all roles."
        action={
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline">
                <RotateCcw aria-hidden /> Reset demo data
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Reset all demo data?</AlertDialogTitle>
                <AlertDialogDescription>
                  This removes every report, listing and point stored in this browser and restores the original sample records.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => {
                    resetDemo()
                    toast.success("Demo data restored")
                  }}
                >
                  Reset
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Total reports" value={state.reports.length} />
        <StatCard label="Guest reports" value={state.reports.filter((r) => r.isGuest).length} />
        <StatCard label="Donation listings" value={state.donations.length} />
        <StatCard label="Demo citizen points" value={totalPoints} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="flex flex-col gap-3 rounded-2xl border bg-card p-5 shadow-sm" aria-labelledby="pipeline">
          <h2 id="pipeline" className="font-display text-lg font-semibold">
            Report pipeline
          </h2>
          <ul className="flex flex-col gap-2">
            {statuses.map((s) => {
              const count = state.reports.filter((r) => r.status === s).length
              const pct = state.reports.length ? (count / state.reports.length) * 100 : 0
              return (
                <li key={s} className="flex items-center gap-3">
                  <StatusBadge status={s} className="w-52 justify-center" />
                  <span className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                    <span className="block h-full rounded-full bg-fresh" style={{ width: `${pct}%` }} />
                  </span>
                  <span className="w-6 text-right text-sm tabular-nums">{count}</span>
                </li>
              )
            })}
          </ul>
        </section>

        <section className="flex flex-col gap-3 rounded-2xl border bg-card p-5 shadow-sm" aria-labelledby="workers">
          <h2 id="workers" className="font-display text-lg font-semibold">
            Field workers
          </h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-muted-foreground">
                <th className="pb-2 font-medium">Worker</th>
                <th className="pb-2 text-right font-medium">Active</th>
                <th className="pb-2 text-right font-medium">Awaiting</th>
                <th className="pb-2 text-right font-medium">Resolved</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {WORKERS.map((w) => {
                const mine = state.reports.filter((r) => r.assignedWorkerId === w.id)
                return (
                  <tr key={w.id}>
                    <td className="py-2.5">
                      <span className="block font-medium">{w.name}</span>
                      <span className="text-xs text-muted-foreground">{w.zone}</span>
                    </td>
                    <td className="py-2.5 text-right tabular-nums">
                      {mine.filter((r) => r.status === "Assigned" || r.status === "In Progress").length}
                    </td>
                    <td className="py-2.5 text-right tabular-nums">
                      {mine.filter((r) => r.status === "Completed – Awaiting Verification").length}
                    </td>
                    <td className="py-2.5 text-right tabular-nums">{mine.filter((r) => r.status === "Resolved").length}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </section>
      </div>

      <section className="flex flex-col gap-3 rounded-2xl border bg-card p-5 shadow-sm" aria-labelledby="activity">
        <h2 id="activity" className="font-display text-lg font-semibold">
          Recent activity this session
        </h2>
        {state.activity.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Actions taken in any role (submitting, verifying, assigning, completing) will be logged here.
          </p>
        ) : (
          <ul className="flex flex-col divide-y">
            {state.activity.slice(0, 20).map((a) => (
              <li key={a.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5 text-sm">
                <span className="w-28 text-xs text-muted-foreground">{formatDateTime(a.at)}</span>
                <span className="rounded-full bg-muted px-2 py-0.5 text-xs">{ROLE_LABEL[a.role]}</span>
                <span>{a.message}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

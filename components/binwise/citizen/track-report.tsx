"use client"

import { useState } from "react"
import { AlertCircle, MapPin, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useBinWise } from "@/lib/binwise/store"
import { WORKERS } from "@/lib/binwise/seed"
import { formatDateTime } from "@/lib/binwise/helpers"
import { PageHeader, StatusBadge, StatusHistory, StatusProgress } from "../shared"

export function TrackReport({ initialId }: { initialId: string }) {
  const { state } = useBinWise()
  const [query, setQuery] = useState(initialId)
  const [searched, setSearched] = useState(initialId)
  const report = searched ? state.reports.find((r) => r.id.toLowerCase() === searched.trim().toLowerCase()) : undefined
  const worker = WORKERS.find((w) => w.id === report?.assignedWorkerId)
  const myReports = state.reports.filter((r) => state.myReportIds.includes(r.id))

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Citizen"
        title="Track a report"
        description="Enter the Report ID you received after submission. Works for guest reports too."
      />

      <form
        onSubmit={(e) => {
          e.preventDefault()
          setSearched(query)
        }}
        className="flex flex-col gap-2 sm:flex-row"
        role="search"
      >
        <label htmlFor="track-id" className="sr-only">
          Report ID
        </label>
        <Input
          id="track-id"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g. BW-RNC-2026-00125"
          className="h-11 font-mono sm:max-w-md"
        />
        <Button type="submit" size="lg" disabled={!query.trim()}>
          <Search aria-hidden /> Track
        </Button>
      </form>

      {myReports.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-muted-foreground">Your reports:</span>
          {myReports.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => {
                setQuery(r.id)
                setSearched(r.id)
              }}
              className="rounded-full border bg-card px-3 py-1 font-mono text-xs hover:bg-muted"
            >
              {r.id}
            </button>
          ))}
        </div>
      )}

      {searched && !report && (
        <div className="flex items-start gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-5" role="alert">
          <AlertCircle className="size-5 shrink-0 text-destructive" aria-hidden />
          <div className="flex flex-col gap-1">
            <p className="font-medium">No report found for “{searched}”</p>
            <p className="text-sm text-muted-foreground">Check the ID format, for example BW-RNC-2026-00125.</p>
          </div>
        </div>
      )}

      {report && (
        <article className="grid gap-6 lg:grid-cols-5">
          <div className="flex flex-col gap-5 rounded-2xl border bg-card p-5 shadow-sm md:p-6 lg:col-span-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex flex-col gap-1">
                <span className="font-mono text-sm text-muted-foreground">{report.id}</span>
                <h2 className="font-display text-xl font-semibold">{report.category}</h2>
              </div>
              <StatusBadge status={report.status} className="text-sm" />
            </div>

            <StatusProgress status={report.status} />

            {report.status === "Rejected" && (
              <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4">
                <p className="text-sm font-medium text-destructive">Report rejected</p>
                <p className="text-sm leading-relaxed">{report.rejectionReason}</p>
              </div>
            )}

            <dl className="grid gap-4 text-sm sm:grid-cols-2">
              <div className="flex flex-col gap-1 sm:col-span-2">
                <dt className="text-xs text-muted-foreground">Description</dt>
                <dd className="leading-relaxed">{report.description}</dd>
              </div>
              <div className="flex flex-col gap-1">
                <dt className="text-xs text-muted-foreground">Location</dt>
                <dd className="flex items-start gap-1.5">
                  <MapPin className="mt-0.5 size-3.5 shrink-0 text-fresh" aria-hidden />
                  {report.location}
                </dd>
              </div>
              <div className="flex flex-col gap-1">
                <dt className="text-xs text-muted-foreground">Severity · Priority</dt>
                <dd>
                  {report.severity} · {report.priority}
                </dd>
              </div>
              <div className="flex flex-col gap-1">
                <dt className="text-xs text-muted-foreground">Submitted</dt>
                <dd>{formatDateTime(report.createdAt)}</dd>
              </div>
              <div className="flex flex-col gap-1">
                <dt className="text-xs text-muted-foreground">Field worker</dt>
                <dd>{worker ? `${worker.name} (${worker.zone})` : "Not yet assigned"}</dd>
              </div>
            </dl>

            <div className="grid gap-3 sm:grid-cols-2">
              <figure className="flex flex-col gap-2">
                <img src={report.photo || "/placeholder.svg"} alt={`Reported ${report.category} waste`} className="aspect-video w-full rounded-xl object-cover" />
                <figcaption className="text-xs text-muted-foreground">Reported photo</figcaption>
              </figure>
              {report.afterPhoto && (
                <figure className="flex flex-col gap-2">
                  <img src={report.afterPhoto || "/placeholder.svg"} alt="Site after clean-up" className="aspect-video w-full rounded-xl object-cover" />
                  <figcaption className="text-xs text-muted-foreground">After clean-up · {report.completionRemarks}</figcaption>
                </figure>
              )}
            </div>
          </div>

          <aside className="flex flex-col gap-4 rounded-2xl border bg-card p-5 shadow-sm md:p-6 lg:col-span-2">
            <h3 className="font-display font-semibold">Status history</h3>
            <StatusHistory history={report.history} />
          </aside>
        </article>
      )}
    </div>
  )
}

"use client"

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"
import { CheckCircle2, ClipboardList, Clock, Gift, Info } from "lucide-react"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { useBinWise } from "@/lib/binwise/store"
import { WASTE_CATEGORIES } from "@/lib/binwise/types"
import { formatDate } from "@/lib/binwise/helpers"
import { PageHeader, StatCard } from "./shared"

export function CommunityImpact() {
  const { state } = useBinWise()
  const reports = state.reports
  const resolved = reports.filter((r) => r.status === "Resolved")
  const resolutionRate = reports.length ? Math.round((resolved.length / reports.length) * 100) : 0
  const resolutionHours = resolved
    .map((r) => {
      const end = r.history.find((h) => h.status === "Resolved")?.at
      return end ? (Date.parse(end) - Date.parse(r.createdAt)) / 3600000 : null
    })
    .filter((h): h is number => h !== null)
  const avgDays = resolutionHours.length ? (resolutionHours.reduce((a, b) => a + b, 0) / resolutionHours.length / 24).toFixed(1) : "—"
  const donated = state.donations.filter((d) => d.status === "Completed" || d.status === "Collected").length

  const categoryData = WASTE_CATEGORIES.map((c) => ({
    category: c.replace(" debris", "").replace(" waste", ""),
    reports: reports.filter((r) => r.category === c).length,
    resolved: resolved.filter((r) => r.category === c).length,
  })).filter((d) => d.reports > 0)

  const gallery = resolved.filter((r) => r.afterPhoto)

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Community Impact"
        title="What the community has achieved"
        description="Every figure on this page is calculated live from the reports and donation listings stored in this demo."
      />

      <p className="flex items-start gap-2 rounded-xl bg-muted p-4 text-sm leading-relaxed text-muted-foreground">
        <Info className="mt-0.5 size-4 shrink-0 text-fresh" aria-hidden />
        Includes illustrative sample records created for this prototype. Figures are not official municipal statistics.
      </p>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Reports submitted" value={reports.length} icon={<ClipboardList className="size-4" />} />
        <StatCard label="Reports resolved" value={resolved.length} hint={`${resolutionRate}% resolution rate`} icon={<CheckCircle2 className="size-4" />} />
        <StatCard label="Avg. time to resolve" value={avgDays === "—" ? avgDays : `${avgDays} days`} icon={<Clock className="size-4" />} />
        <StatCard label="Items donated / collected" value={donated} icon={<Gift className="size-4" />} />
      </div>

      <section className="flex flex-col gap-4 rounded-2xl border bg-card p-5 shadow-sm" aria-labelledby="by-category">
        <h2 id="by-category" className="font-display text-lg font-semibold">
          Reports by waste category
        </h2>
        <ChartContainer
          config={{
            reports: { label: "Reported", color: "var(--chart-4)" },
            resolved: { label: "Resolved", color: "var(--chart-1)" },
          }}
          className="h-64 w-full"
        >
          <BarChart data={categoryData} margin={{ left: -20 }}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="category" tickLine={false} axisLine={false} fontSize={12} />
            <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={12} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Bar dataKey="reports" fill="var(--color-reports)" radius={6} />
            <Bar dataKey="resolved" fill="var(--color-resolved)" radius={6} />
          </BarChart>
        </ChartContainer>
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="before-after">
        <h2 id="before-after" className="font-display text-lg font-semibold">
          Before & after
        </h2>
        {gallery.length === 0 ? (
          <p className="text-sm text-muted-foreground">Resolved reports with clean-up proof will appear here.</p>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {gallery.map((r) => (
              <li key={r.id} className="flex flex-col gap-3 rounded-2xl border bg-card p-4 shadow-sm">
                <div className="grid grid-cols-2 gap-2">
                  <figure className="flex flex-col gap-1">
                    <img src={r.photo || "/placeholder.svg"} alt={`Before: ${r.category} waste at ${r.location}`} className="aspect-[4/3] w-full rounded-xl object-cover" />
                    <figcaption className="text-xs font-medium text-muted-foreground">Before</figcaption>
                  </figure>
                  <figure className="flex flex-col gap-1">
                    <img src={r.afterPhoto || "/placeholder.svg"} alt={`After clean-up at ${r.location}`} className="aspect-[4/3] w-full rounded-xl object-cover" />
                    <figcaption className="text-xs font-medium text-fresh">After</figcaption>
                  </figure>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-medium">{r.location}</span>
                  <span className="text-xs text-muted-foreground">
                    {r.id} · {r.category} · resolved {formatDate(r.updatedAt)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

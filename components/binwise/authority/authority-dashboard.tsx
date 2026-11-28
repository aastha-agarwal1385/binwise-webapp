"use client"

import { useMemo, useState } from "react"
import { AlertTriangle, CheckCircle2, ClipboardList, Hourglass, Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useBinWise } from "@/lib/binwise/store"
import { WORKERS } from "@/lib/binwise/seed"
import { formatDateTime } from "@/lib/binwise/helpers"
import { PRIORITIES, REPORT_FLOW, WASTE_CATEGORIES } from "@/lib/binwise/types"
import { EmptyState, PageHeader, StatCard, StatusBadge } from "../shared"
import { ReportDetailDialog } from "./report-detail-dialog"

const ALL = "all"

export function AuthorityDashboard() {
  const { state } = useBinWise()
  const [status, setStatus] = useState(ALL)
  const [category, setCategory] = useState(ALL)
  const [priority, setPriority] = useState(ALL)
  const [search, setSearch] = useState("")
  const [openId, setOpenId] = useState<string | null>(null)

  const reports = state.reports
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return reports.filter(
      (r) =>
        (status === ALL || r.status === status) &&
        (category === ALL || r.category === category) &&
        (priority === ALL || r.priority === priority) &&
        (!q || r.id.toLowerCase().includes(q) || r.location.toLowerCase().includes(q) || r.description.toLowerCase().includes(q)),
    )
  }, [reports, status, category, priority, search])

  const pendingReview = reports.filter((r) => r.status === "Submitted" || r.status === "Under Review").length
  const awaiting = reports.filter((r) => r.status === "Completed – Awaiting Verification").length
  const inField = reports.filter((r) => r.status === "Assigned" || r.status === "In Progress").length
  const resolved = reports.filter((r) => r.status === "Resolved").length

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Municipal Authority"
        title="Ward reports dashboard"
        description="Review incoming citizen reports, verify or reject them, assign field workers and approve completion proof."
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Needs review" value={pendingReview} icon={<ClipboardList className="size-4" />} />
        <StatCard label="With field workers" value={inField} icon={<Hourglass className="size-4" />} />
        <StatCard label="Awaiting your verification" value={awaiting} icon={<AlertTriangle className="size-4" />} />
        <StatCard label="Resolved" value={resolved} icon={<CheckCircle2 className="size-4" />} />
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border bg-card p-4 shadow-sm lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ID, location or description"
            className="pl-9"
            aria-label="Search reports"
          />
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:flex">
          <FilterSelect label="Status" value={status} onChange={setStatus} options={[...REPORT_FLOW, "Rejected"]} />
          <FilterSelect label="Category" value={category} onChange={setCategory} options={[...WASTE_CATEGORIES]} />
          <FilterSelect label="Priority" value={priority} onChange={setPriority} options={[...PRIORITIES]} />
        </div>
      </div>

      <p className="text-sm text-muted-foreground" aria-live="polite">
        Showing {filtered.length} of {reports.length} reports
      </p>

      {filtered.length === 0 ? (
        <EmptyState icon={<ClipboardList className="size-6" />} title="No matching reports" description="Try clearing a filter or search term." />
      ) : (
        <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((r) => {
            const worker = WORKERS.find((w) => w.id === r.assignedWorkerId)
            return (
              <li key={r.id}>
                <button
                  type="button"
                  onClick={() => setOpenId(r.id)}
                  className="flex h-full w-full flex-col overflow-hidden rounded-2xl border bg-card text-left shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="relative">
                    <img src={r.photo || "/placeholder.svg"} alt="" className="aspect-[16/9] w-full object-cover" />
                    <StatusBadge status={r.status} className="absolute left-3 top-3 shadow-sm" />
                    {(r.priority === "Urgent" || r.priority === "High") && (
                      <span className="absolute right-3 top-3 rounded-full bg-destructive px-2 py-0.5 text-xs font-medium text-destructive-foreground">
                        {r.priority}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col gap-1.5 p-4">
                    <span className="font-mono text-xs text-muted-foreground">{r.id}</span>
                    <span className="font-medium">{r.category}</span>
                    <span className="line-clamp-2 text-sm text-muted-foreground">{r.location}</span>
                    <span className="mt-auto pt-2 text-xs text-muted-foreground">
                      {formatDateTime(r.createdAt)} · {worker ? worker.name : r.isGuest ? "Guest report" : r.reporterName}
                    </span>
                  </div>
                </button>
              </li>
            )
          })}
        </ul>
      )}

      <ReportDetailDialog reportId={openId} onClose={() => setOpenId(null)} />
    </div>
  )
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  options: string[]
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-full lg:w-48" aria-label={`Filter by ${label.toLowerCase()}`}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>All {label.toLowerCase()}</SelectItem>
        {options.map((o) => (
          <SelectItem key={o} value={o}>
            {o}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

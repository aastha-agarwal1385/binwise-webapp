"use client"

import { useState } from "react"
import { HardHat, MapPin } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useBinWise } from "@/lib/binwise/store"
import { WORKERS } from "@/lib/binwise/seed"
import { formatDateTime } from "@/lib/binwise/helpers"
import type { Report, Worker } from "@/lib/binwise/types"
import { EmptyState, ImageUpload, PageHeader, StatCard, StatusBadge } from "./shared"

export function WorkerDashboard() {
  const { state } = useBinWise()
  const [workerId, setWorkerId] = useState(WORKERS[0].id)
  const worker = WORKERS.find((w) => w.id === workerId)!
  const mine = state.reports.filter((r) => r.assignedWorkerId === workerId)
  const active = mine.filter((r) => r.status === "Assigned" || r.status === "In Progress")
  const awaiting = mine.filter((r) => r.status === "Completed – Awaiting Verification")
  const done = mine.filter((r) => r.status === "Resolved")

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Field Worker"
        title={`Tasks for ${worker.name}`}
        description="Accept assigned tasks, mark them in progress and upload an after-cleaning photo as proof of completion."
        action={
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="worker-select" className="text-xs text-muted-foreground">
              Viewing as (demo worker)
            </Label>
            <Select value={workerId} onValueChange={setWorkerId}>
              <SelectTrigger id="worker-select" className="w-64">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {WORKERS.map((w) => (
                  <SelectItem key={w.id} value={w.id}>
                    {w.name} · {w.zone}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        }
      />

      <div className="grid grid-cols-3 gap-3">
        <StatCard label="Active tasks" value={active.length} />
        <StatCard label="Awaiting approval" value={awaiting.length} />
        <StatCard label="Resolved" value={done.length} />
      </div>

      <section className="flex flex-col gap-3" aria-labelledby="active-tasks">
        <h2 id="active-tasks" className="font-display text-lg font-semibold">
          Active tasks
        </h2>
        {active.length === 0 ? (
          <EmptyState
            icon={<HardHat className="size-6" />}
            title="No active tasks"
            description="When a municipal officer assigns a verified report to you, it will appear here."
          />
        ) : (
          <ul className="flex flex-col gap-4">
            {active.map((r) => (
              <TaskCard key={r.id} report={r} worker={worker} />
            ))}
          </ul>
        )}
      </section>

      {awaiting.length + done.length > 0 && (
        <section className="flex flex-col gap-3" aria-labelledby="submitted-tasks">
          <h2 id="submitted-tasks" className="font-display text-lg font-semibold">
            Submitted & completed
          </h2>
          <ul className="flex flex-col divide-y overflow-hidden rounded-2xl border bg-card">
            {[...awaiting, ...done].map((r) => (
              <li key={r.id} className="flex items-center gap-4 p-4">
                <img src={r.afterPhoto || r.photo} alt="" className="size-12 rounded-lg object-cover" />
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="font-mono text-xs text-muted-foreground">{r.id}</span>
                  <span className="truncate text-sm">{r.location}</span>
                </div>
                <StatusBadge status={r.status} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

function TaskCard({ report, worker }: { report: Report; worker: Worker }) {
  const b = useBinWise()
  const [afterPhoto, setAfterPhoto] = useState("")
  const [remarks, setRemarks] = useState("")
  const [errors, setErrors] = useState<{ photo?: string; remarks?: string }>({})
  const lastNote = [...report.history].reverse().find((h) => h.note?.startsWith("Sent back"))

  function submitProof() {
    const e: typeof errors = {}
    if (!afterPhoto) e.photo = "Upload an after-cleaning photo as proof."
    if (remarks.trim().length < 5) e.remarks = "Add short completion remarks (min 5 characters)."
    setErrors(e)
    if (Object.keys(e).length) return
    b.completeTask(report.id, worker.name, afterPhoto, remarks)
    toast.success("Proof submitted. Awaiting municipal verification.")
  }

  return (
    <li className="grid gap-5 rounded-2xl border bg-card p-5 shadow-sm md:grid-cols-5">
      <div className="flex flex-col gap-3 md:col-span-2">
        <img src={report.photo || "/placeholder.svg"} alt={`Reported ${report.category} waste`} className="aspect-video w-full rounded-xl object-cover" />
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs text-muted-foreground">{report.id}</span>
          <StatusBadge status={report.status} />
          <span className="rounded-full bg-muted px-2 py-0.5 text-xs">Priority: {report.priority}</span>
        </div>
        <p className="font-medium">{report.category}</p>
        <p className="flex items-start gap-1.5 text-sm">
          <MapPin className="mt-0.5 size-3.5 shrink-0 text-fresh" aria-hidden /> {report.location}
        </p>
        <p className="text-sm leading-relaxed text-muted-foreground">{report.description}</p>
        <p className="text-xs text-muted-foreground">Updated {formatDateTime(report.updatedAt)}</p>
      </div>

      <div className="flex flex-col gap-4 md:col-span-3">
        {lastNote && report.status === "In Progress" && (
          <p className="rounded-xl bg-destructive/5 p-3 text-sm text-destructive">{lastNote.note}</p>
        )}
        {report.status === "Assigned" && !report.acceptedAt && (
          <div className="flex flex-col gap-3 rounded-xl bg-muted p-4">
            <p className="text-sm">New task assigned to you. Accept it to confirm you will handle this site.</p>
            <Button className="self-start" onClick={() => b.acceptTask(report.id, worker.name)}>
              Accept task
            </Button>
          </div>
        )}
        {report.status === "Assigned" && report.acceptedAt && (
          <div className="flex flex-col gap-3 rounded-xl bg-muted p-4">
            <p className="text-sm">Task accepted. Mark it in progress when you reach the site.</p>
            <Button className="self-start" onClick={() => b.startTask(report.id, worker.name)}>
              Mark in progress
            </Button>
          </div>
        )}
        {report.status === "In Progress" && (
          <div className="flex flex-col gap-4">
            <ImageUpload label="After-cleaning photo" value={afterPhoto} onChange={setAfterPhoto} error={errors.photo} />
            <div className="flex flex-col gap-2">
              <Label htmlFor={`remarks-${report.id}`}>Completion remarks</Label>
              <Textarea
                id={`remarks-${report.id}`}
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                rows={3}
                maxLength={300}
                placeholder="e.g. Cleared 3 bags of plastic, area swept, bin requested."
                aria-invalid={!!errors.remarks}
              />
              {errors.remarks && <p className="text-xs text-destructive">{errors.remarks}</p>}
            </div>
            <Button className="self-start" onClick={submitProof}>
              Submit completion proof
            </Button>
          </div>
        )}
      </div>
    </li>
  )
}

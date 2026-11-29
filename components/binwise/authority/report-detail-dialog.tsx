"use client"

import { useState } from "react"
import { MapPin } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useBinWise } from "@/lib/binwise/store"
import { WORKERS } from "@/lib/binwise/seed"
import { formatDateTime } from "@/lib/binwise/helpers"
import { PRIORITIES, type Priority } from "@/lib/binwise/types"
import { StatusBadge, StatusHistory } from "../shared"

export function ReportDetailDialog({ reportId, onClose }: { reportId: string | null; onClose: () => void }) {
  const { state } = useBinWise()
  const report = state.reports.find((r) => r.id === reportId)

  return (
    <Dialog open={!!report} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        {report && <DetailBody key={report.id} reportId={report.id} />}
      </DialogContent>
    </Dialog>
  )
}

function DetailBody({ reportId }: { reportId: string }) {
  const b = useBinWise()
  const report = b.state.reports.find((r) => r.id === reportId)!
  const [workerId, setWorkerId] = useState(report.assignedWorkerId ?? "")
  const [reason, setReason] = useState("")
  const [mode, setMode] = useState<"none" | "reject" | "rework">("none")
  const worker = WORKERS.find((w) => w.id === report.assignedWorkerId)
  const closed = report.status === "Resolved" || report.status === "Rejected"
  const canReview = report.status === "Submitted" || report.status === "Under Review"

  function submitReason() {
    if (reason.trim().length < 5) {
      toast.error("Please enter a reason of at least 5 characters.")
      return
    }
    if (mode === "reject") {
      b.rejectReport(report.id, reason.trim())
      toast.success(`${report.id} rejected. The citizen will see your reason.`)
    } else {
      b.sendBackForRework(report.id, reason.trim())
      toast.success(`${report.id} sent back to the field worker.`)
    }
    setReason("")
    setMode("none")
  }

  return (
    <>
      <DialogHeader>
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs text-muted-foreground">{report.id}</span>
          <StatusBadge status={report.status} />
        </div>
        <DialogTitle className="font-display text-xl">{report.category} waste</DialogTitle>
        <DialogDescription className="flex items-start gap-1.5">
          <MapPin className="mt-0.5 size-3.5 shrink-0" aria-hidden /> {report.location}
        </DialogDescription>
      </DialogHeader>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-2">
            <figure className={report.afterPhoto ? "" : "col-span-2"}>
              <img src={report.photo || "/placeholder.svg"} alt="Reported waste" className="aspect-[4/3] w-full rounded-xl object-cover" />
              <figcaption className="mt-1 text-xs text-muted-foreground">Before</figcaption>
            </figure>
            {report.afterPhoto && (
              <figure>
                <img src={report.afterPhoto || "/placeholder.svg"} alt="After clean-up" className="aspect-[4/3] w-full rounded-xl object-cover" />
                <figcaption className="mt-1 text-xs text-muted-foreground">After (worker proof)</figcaption>
              </figure>
            )}
          </div>
          <p className="text-sm leading-relaxed">{report.description}</p>
          {report.completionRemarks && (
            <p className="rounded-xl bg-muted p-3 text-sm leading-relaxed">
              <span className="font-medium">Worker remarks: </span>
              {report.completionRemarks}
            </p>
          )}
          {report.rejectionReason && (
            <p className="rounded-xl bg-destructive/5 p-3 text-sm text-destructive">Rejected: {report.rejectionReason}</p>
          )}
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-xs text-muted-foreground">Reporter</dt>
              <dd>{report.reporterName}{report.isGuest && " (guest)"}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Submitted</dt>
              <dd>{formatDateTime(report.createdAt)}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Severity</dt>
              <dd>{report.severity}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Field worker</dt>
              <dd>{worker ? `${worker.name}${report.acceptedAt ? " · accepted" : ""}` : "—"}</dd>
            </div>
          </dl>
        </div>

        <div className="flex flex-col gap-5">
          <section className="flex flex-col gap-3 rounded-xl border p-4" aria-label="Actions">
            <h3 className="text-sm font-semibold">Actions</h3>

            <div className="flex flex-col gap-1.5">
                <Label htmlFor="priority">Priority</Label>
                <Select
                  value={report.priority}
                  disabled={closed}
                  onValueChange={(v) => {
                    if (closed || v === report.priority) return
                    b.setPriority(report.id, v as Priority)
                    toast.success(`Priority set to ${v}`)
                  }}
                >
                  <SelectTrigger id="priority" className="w-full" aria-describedby={closed ? "priority-locked" : undefined}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PRIORITIES.map((p) => (
                      <SelectItem key={p} value={p}>
                        {p}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {closed && (
                  <p id="priority-locked" className="text-xs text-muted-foreground">
                    Priority is locked because this report is {report.status.toLowerCase()}.
                  </p>
                )}
              </div>

            {canReview && mode === "none" && (
              <div className="flex flex-wrap gap-2">
                {report.status === "Submitted" && (
                  <Button variant="outline" onClick={() => b.reviewReport(report.id)}>
                    Start review
                  </Button>
                )}
                <Button
                  onClick={() => {
                    b.verifyReport(report.id)
                    toast.success(`${report.id} verified`)
                  }}
                >
                  Verify report
                </Button>
                <Button variant="outline" className="text-destructive" onClick={() => setMode("reject")}>
                  Reject
                </Button>
              </div>
            )}

            {report.status === "Verified" && (
              <div className="flex flex-col gap-2">
                <Label htmlFor="worker">Assign field worker</Label>
                <Select value={workerId} onValueChange={setWorkerId}>
                  <SelectTrigger id="worker" className="w-full">
                    <SelectValue placeholder="Choose a worker" />
                  </SelectTrigger>
                  <SelectContent>
                    {WORKERS.map((w) => {
                      const load = b.state.reports.filter(
                        (r) => r.assignedWorkerId === w.id && (r.status === "Assigned" || r.status === "In Progress"),
                      ).length
                      return (
                        <SelectItem key={w.id} value={w.id}>
                          {w.name} · {w.zone} · {load} active
                        </SelectItem>
                      )
                    })}
                  </SelectContent>
                </Select>
                <Button
                  disabled={!workerId}
                  onClick={() => {
                    b.assignReport(report.id, workerId)
                    toast.success(`Assigned to ${WORKERS.find((w) => w.id === workerId)?.name}`)
                  }}
                >
                  Assign task
                </Button>
              </div>
            )}

            {(report.status === "Assigned" || report.status === "In Progress") && (
              <p className="text-sm text-muted-foreground">
                Waiting for {worker?.name ?? "the field worker"} to {report.status === "Assigned" ? "accept and start" : "complete"} the task.
              </p>
            )}

            {report.status === "Completed – Awaiting Verification" && mode === "none" && (
              <div className="flex flex-col gap-2">
                <p className="text-sm text-muted-foreground">Compare the before and after photos, then decide.</p>
                <div className="flex flex-wrap gap-2">
                  <Button
                    onClick={() => {
                      b.approveCompletion(report.id)
                      toast.success(`${report.id} marked Resolved`)
                    }}
                  >
                    Approve & resolve
                  </Button>
                  <Button variant="outline" onClick={() => setMode("rework")}>
                    Send back for rework
                  </Button>
                </div>
              </div>
            )}

            {mode !== "none" && (
              <div className="flex flex-col gap-2">
                <Label htmlFor="reason">{mode === "reject" ? "Reason for rejection" : "What needs to be redone?"}</Label>
                <Textarea
                  id="reason"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  rows={3}
                  maxLength={300}
                  placeholder={mode === "reject" ? "e.g. Duplicate of BW-RNC-2026-00118 / location outside ward" : "e.g. Waste still visible near the drain"}
                />
                <div className="flex gap-2">
                  <Button variant={mode === "reject" ? "destructive" : "default"} onClick={submitReason}>
                    {mode === "reject" ? "Confirm rejection" : "Send back"}
                  </Button>
                  <Button variant="ghost" onClick={() => setMode("none")}>
                    Cancel
                  </Button>
                </div>
              </div>
            )}

            {closed && <p className="text-sm text-muted-foreground">This report is closed. No further actions.</p>}
          </section>

          <section className="flex flex-col gap-3">
            <h3 className="text-sm font-semibold">Status history</h3>
            <StatusHistory history={report.history} />
          </section>
        </div>
      </div>
    </>
  )
}

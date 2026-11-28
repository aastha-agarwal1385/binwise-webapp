"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react"
import { toast } from "sonner"
import { AUTHORITY_NAME, CITIZEN_NAME, STATE_VERSION, WORKERS, createSeedState, reportId } from "./seed"
import type {
  BinWiseState,
  Donation,
  DonationCategory,
  ItemCondition,
  PointsEntry,
  Priority,
  Report,
  ReportStatus,
  Role,
  Severity,
  WasteCategory,
} from "./types"

const STORAGE_KEY = "binwise-demo-state"

export const PRIORITY_LOCKED_STATUSES: readonly ReportStatus[] = ["Resolved", "Rejected"]

export const POINT_RULES = {
  reportVerified: 20,
  reportResolved: 30,
  donationCompleted: 25,
} as const

export interface NewReportInput {
  category: WasteCategory
  description: string
  location: string
  severity: Severity
  photo: string
  isGuest: boolean
  reporterName?: string
}

export interface NewDonationInput {
  name: string
  category: DonationCategory
  description: string
  condition: ItemCondition
  location: string
  image: string
}

interface BinWiseContextValue {
  state: BinWiseState
  ready: boolean
  submitReport: (input: NewReportInput) => Report
  reviewReport: (id: string) => void
  verifyReport: (id: string) => void
  rejectReport: (id: string, reason: string) => void
  assignReport: (id: string, workerId: string) => void
  setPriority: (id: string, priority: Priority) => void
  acceptTask: (id: string, workerName: string) => void
  startTask: (id: string, workerName: string) => void
  completeTask: (id: string, workerName: string, afterPhoto: string, remarks: string) => void
  approveCompletion: (id: string) => void
  sendBackForRework: (id: string, note: string) => void
  addDonation: (input: NewDonationInput) => void
  advanceDonation: (id: string, patch?: Partial<Donation>) => void
  resetDemo: () => void
  totalPoints: number
}

const BinWiseContext = createContext<BinWiseContextValue | null>(null)

const now = () => new Date().toISOString()

function loadState(): BinWiseState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return createSeedState()
    const parsed = JSON.parse(raw) as BinWiseState
    if (parsed.version !== STATE_VERSION || !Array.isArray(parsed.reports)) return createSeedState()
    return parsed
  } catch {
    return createSeedState()
  }
}

function awardOnce(points: PointsEntry[], key: string, amount: number, label: string): PointsEntry[] {
  if (points.some((p) => p.key === key)) return points
  return [...points, { key, points: amount, label, at: now() }]
}

function withActivity(s: BinWiseState, role: Role, message: string): BinWiseState {
  const entry = { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, at: now(), role, message }
  return { ...s, activity: [entry, ...s.activity].slice(0, 60) }
}

export function BinWiseProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<BinWiseState>(createSeedState)
  const [ready, setReady] = useState(false)
  const quotaWarned = useRef(false)

  useEffect(() => {
    setState(loadState())
    setReady(true)
  }, [])

  useEffect(() => {
    if (!ready) return
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      if (!quotaWarned.current) {
        quotaWarned.current = true
        toast.error("Browser storage is full. Use Reset demo data in the Admin view to free space.")
      }
    }
  }, [state, ready])

  const updateReport = useCallback(
    (
      id: string,
      allowed: ReportStatus[],
      next: (r: Report) => Partial<Report> & { status: ReportStatus },
      entry: { by: string; note?: string },
      role: Role,
      message: string,
    ) => {
      setState((s) => {
        const report = s.reports.find((r) => r.id === id)
        if (!report || !allowed.includes(report.status)) return s
        const patch = next(report)
        const at = now()
        const updated: Report = {
          ...report,
          ...patch,
          updatedAt: at,
          history: [...report.history, { status: patch.status, at, by: entry.by, note: entry.note }],
        }
        let points = s.points
        const isMine = s.myReportIds.includes(id) && !report.isGuest
        if (isMine && patch.status === "Verified") {
          points = awardOnce(points, `report-verified:${id}`, POINT_RULES.reportVerified, "Report verified")
        }
        if (isMine && patch.status === "Resolved") {
          points = awardOnce(points, `report-resolved:${id}`, POINT_RULES.reportResolved, "Report resolved")
        }
        return withActivity(
          { ...s, points, reports: s.reports.map((r) => (r.id === id ? updated : r)) },
          role,
          message,
        )
      })
    },
    [],
  )

  const counterRef = useRef(state.reportCounter)
  useEffect(() => {
    counterRef.current = Math.max(counterRef.current, state.reportCounter)
  }, [state.reportCounter])

  const submitReport = useCallback((input: NewReportInput): Report => {
    const at = now()
    counterRef.current += 1
    const counter = counterRef.current
    const reporterName = input.isGuest ? input.reporterName?.trim() || "Guest" : CITIZEN_NAME
    const created: Report = {
      id: reportId(counter),
      category: input.category,
      description: input.description.trim(),
      location: input.location.trim(),
      severity: input.severity,
      priority: input.severity === "High" ? "High" : "Normal",
      photo: input.photo,
      status: "Submitted",
      reporterName,
      isGuest: input.isGuest,
      createdAt: at,
      updatedAt: at,
      history: [{ status: "Submitted", at, by: reporterName }],
    }
    setState((s) =>
      withActivity(
        {
          ...s,
          reportCounter: Math.max(s.reportCounter, counter),
          reports: [created, ...s.reports],
          myReportIds: input.isGuest ? s.myReportIds : [created.id, ...s.myReportIds],
        },
        "citizen",
        `New report ${created.id} submitted (${input.category})`,
      ),
    )
    return created
  }, [])

  const value = useMemo<BinWiseContextValue>(() => {
    const workerName = (id: string) => WORKERS.find((w) => w.id === id)?.name ?? id
    return {
      state,
      ready,
      totalPoints: state.points.reduce((sum, p) => sum + p.points, 0),
      submitReport,
      reviewReport: (id) =>
        updateReport(id, ["Submitted"], () => ({ status: "Under Review" }), { by: AUTHORITY_NAME }, "authority", `${id} taken up for review`),
      verifyReport: (id) =>
        updateReport(id, ["Submitted", "Under Review"], () => ({ status: "Verified" }), { by: AUTHORITY_NAME }, "authority", `${id} verified`),
      rejectReport: (id, reason) =>
        updateReport(
          id,
          ["Submitted", "Under Review"],
          () => ({ status: "Rejected", rejectionReason: reason }),
          { by: AUTHORITY_NAME, note: reason },
          "authority",
          `${id} rejected`,
        ),
      assignReport: (id, workerId) =>
        updateReport(
          id,
          ["Verified"],
          () => ({ status: "Assigned", assignedWorkerId: workerId, acceptedAt: undefined }),
          { by: AUTHORITY_NAME, note: `Assigned to ${workerName(workerId)}` },
          "authority",
          `${id} assigned to ${workerName(workerId)}`,
        ),
      setPriority: (id, priority) =>
      setState((s) => {
        const r = s.reports.find((x) => x.id === id)
        if (!r || PRIORITY_LOCKED_STATUSES.includes(r.status) || r.priority === priority) return s
        return withActivity(
          { ...s, reports: s.reports.map((x) => (x.id === id ? { ...x, priority, updatedAt: now() } : x)) },
          "authority",
          `${id} priority set to ${priority}`,
        )
      }),
      acceptTask: (id, name) =>
        setState((s) => {
          const r = s.reports.find((x) => x.id === id)
          if (!r || r.status !== "Assigned" || r.acceptedAt) return s
          const at = now()
          return withActivity(
            {
              ...s,
              reports: s.reports.map((x) =>
                x.id === id
                  ? { ...x, acceptedAt: at, updatedAt: at, history: [...x.history, { status: "Assigned", at, by: name, note: "Task accepted by field worker" }] }
                  : x,
              ),
            },
            "worker",
            `${name} accepted ${id}`,
          )
        }),
      startTask: (id, name) =>
        updateReport(id, ["Assigned"], () => ({ status: "In Progress" }), { by: name }, "worker", `${name} started work on ${id}`),
      completeTask: (id, name, afterPhoto, remarks) =>
        updateReport(
          id,
          ["In Progress"],
          () => ({ status: "Completed – Awaiting Verification", afterPhoto, completionRemarks: remarks.trim() }),
          { by: name, note: remarks.trim() },
          "worker",
          `${name} submitted completion proof for ${id}`,
        ),
      approveCompletion: (id) =>
        updateReport(
          id,
          ["Completed – Awaiting Verification"],
          () => ({ status: "Resolved" }),
          { by: AUTHORITY_NAME, note: "Completion proof verified" },
          "authority",
          `${id} marked Resolved`,
        ),
      sendBackForRework: (id, note) =>
        updateReport(
          id,
          ["Completed – Awaiting Verification"],
          () => ({ status: "In Progress" }),
          { by: AUTHORITY_NAME, note: `Sent back: ${note}` },
          "authority",
          `${id} sent back for rework`,
        ),
      addDonation: (input) =>
        setState((s) => {
          const id = `DN-${String(31 + s.donations.length + Math.floor(Math.random() * 1000)).padStart(4, "0")}`
          const donation: Donation = {
            ...input,
            id,
            status: "Available",
            ownerName: CITIZEN_NAME,
            isOwnListing: true,
            createdAt: now(),
          }
          return withActivity({ ...s, donations: [donation, ...s.donations] }, "citizen", `New listing: ${input.name}`)
        }),
      advanceDonation: (id, patch) =>
        setState((s) => {
          const d = s.donations.find((x) => x.id === id)
          if (!d) return s
          const order = ["Available", "Requested", "Pickup Scheduled", "Collected", "Completed"] as const
          const idx = order.indexOf(d.status)
          if (idx === order.length - 1) return s
          const nextStatus = order[idx + 1]
          let points = s.points
          if (nextStatus === "Completed" && d.isOwnListing) {
            points = awardOnce(points, `donation-completed:${id}`, POINT_RULES.donationCompleted, "Donation completed")
          }
          return withActivity(
            { ...s, points, donations: s.donations.map((x) => (x.id === id ? { ...x, ...patch, status: nextStatus } : x)) },
            "citizen",
            `${d.name} → ${nextStatus}`,
          )
        }),
      resetDemo: () => {
        window.localStorage.removeItem(STORAGE_KEY)
        quotaWarned.current = false
        setState(createSeedState())
      },
    }
  }, [state, ready, submitReport, updateReport])

  return <BinWiseContext.Provider value={value}>{children}</BinWiseContext.Provider>
}

export function useBinWise() {
  const ctx = useContext(BinWiseContext)
  if (!ctx) throw new Error("useBinWise must be used within BinWiseProvider")
  return ctx
}

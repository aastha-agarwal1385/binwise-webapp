"use client"

import { useId, useState } from "react"
import { Check, ImagePlus, Loader2, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { STATUS_TONE, formatDateTime, readImageFile } from "@/lib/binwise/helpers"
import { REPORT_FLOW, type HistoryEntry, type ReportStatus } from "@/lib/binwise/types"

export function StatusBadge({ status, className }: { status: ReportStatus; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium",
        STATUS_TONE[status],
        className,
      )}
    >
      {status}
    </span>
  )
}

export function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string
  title: string
  description?: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="flex flex-col gap-1">
        {eyebrow && <p className="text-xs font-semibold uppercase tracking-wider text-fresh">{eyebrow}</p>}
        <h1 className="font-display text-2xl font-semibold tracking-tight text-balance md:text-3xl">{title}</h1>
        {description && <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground text-pretty">{description}</p>}
      </div>
      {action}
    </div>
  )
}

export function StatCard({
  label,
  value,
  hint,
  icon,
}: {
  label: string
  value: React.ReactNode
  hint?: string
  icon?: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border bg-card p-4 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-muted-foreground">{label}</span>
        {icon && <span className="text-fresh">{icon}</span>}
      </div>
      <span className="font-display text-2xl font-semibold tabular-nums">{value}</span>
      {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
    </div>
  )
}

export function StatusProgress({ status }: { status: ReportStatus }) {
  if (status === "Rejected") return null
  const current = REPORT_FLOW.indexOf(status)
  return (
    <ol className="flex flex-wrap gap-x-1 gap-y-2" aria-label="Report progress">
      {REPORT_FLOW.map((step, i) => {
        const done = i < current
        const active = i === current
        return (
          <li key={step} className="flex items-center gap-1">
            <span
              className={cn(
                "flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
                done && "bg-secondary text-primary",
                active && "bg-primary text-primary-foreground",
                !done && !active && "bg-muted text-muted-foreground",
              )}
              aria-current={active ? "step" : undefined}
            >
              {done && <Check className="size-3" aria-hidden />}
              {step}
            </span>
            {i < REPORT_FLOW.length - 1 && <span className="h-px w-2 bg-border" aria-hidden />}
          </li>
        )
      })}
    </ol>
  )
}

export function StatusHistory({ history }: { history: HistoryEntry[] }) {
  return (
    <ol className="flex flex-col">
      {[...history].reverse().map((h, i) => (
        <li key={`${h.at}-${i}`} className="relative flex gap-3 pb-4 last:pb-0">
          <span className="relative flex flex-col items-center">
            <span className={cn("mt-1 size-2.5 rounded-full", i === 0 ? "bg-fresh" : "bg-border")} aria-hidden />
            <span className="w-px flex-1 bg-border" aria-hidden />
          </span>
          <div className="flex flex-col gap-0.5">
            <span className="text-sm font-medium">{h.status}</span>
            <span className="text-xs text-muted-foreground">
              {formatDateTime(h.at)} · {h.by}
            </span>
            {h.note && <span className="text-sm leading-relaxed text-muted-foreground">{h.note}</span>}
          </div>
        </li>
      ))}
    </ol>
  )
}

export function ImageUpload({
  value,
  onChange,
  label,
  error,
}: {
  value: string
  onChange: (dataUrl: string) => void
  label: string
  error?: string
}) {
  const id = useId()
  const [loading, setLoading] = useState(false)
  const [readError, setReadError] = useState("")

  async function handleFile(file: File | undefined) {
    if (!file) return
    setReadError("")
    setLoading(true)
    try {
      onChange(await readImageFile(file))
    } catch (e) {
      setReadError(e instanceof Error ? e.message : "Could not read image.")
    } finally {
      setLoading(false)
    }
  }

  const message = readError || error
  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-medium">{label}</span>
      {value ? (
        <div className="relative overflow-hidden rounded-xl border bg-muted">
          <img src={value || "/placeholder.svg"} alt="Selected upload preview" className="aspect-video w-full object-cover" />
          <button
            type="button"
            onClick={() => onChange("")}
            className="absolute right-2 top-2 flex items-center gap-1 rounded-full bg-card/95 px-3 py-1 text-xs font-medium shadow-sm hover:bg-card"
          >
            <X className="size-3.5" aria-hidden /> Remove
          </button>
        </div>
      ) : (
        <label
          htmlFor={id}
          className={cn(
            "flex aspect-video cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed bg-muted/50 p-6 text-center transition-colors hover:border-fresh hover:bg-secondary/60 focus-within:border-fresh",
            message && "border-destructive/60",
          )}
        >
          {loading ? (
            <Loader2 className="size-6 animate-spin text-fresh" aria-hidden />
          ) : (
            <ImagePlus className="size-6 text-fresh" aria-hidden />
          )}
          <span className="text-sm font-medium">{loading ? "Processing image…" : "Tap to upload a photo"}</span>
          <span className="text-xs text-muted-foreground">JPG, PNG or WebP · up to 10 MB</span>
          <input
            id={id}
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(e) => {
              handleFile(e.target.files?.[0])
              e.target.value = ""
            }}
          />
        </label>
      )}
      {message && (
        <p className="text-xs text-destructive" role="alert">
          {message}
        </p>
      )}
    </div>
  )
}

export function EmptyState({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed bg-card px-6 py-12 text-center">
      <span className="text-muted-foreground">{icon}</span>
      <p className="font-medium">{title}</p>
      <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">{description}</p>
    </div>
  )
}

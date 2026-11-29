"use client"

import { useState } from "react"
import { Check, CheckCircle2, Copy, Info, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import { useBinWise } from "@/lib/binwise/store"
import { CITIZEN_NAME } from "@/lib/binwise/seed"
import { SEVERITIES, WASTE_CATEGORIES, type Report, type Severity, type WasteCategory } from "@/lib/binwise/types"
import { ImageUpload, PageHeader } from "../shared"
import type { View } from "../app-shell"

type Errors = Partial<Record<"photo" | "category" | "description" | "location" | "severity", string>>

export function ReportForm({ navigate }: { navigate: (v: View, id?: string) => void }) {
  const { submitReport } = useBinWise()
  const [isGuest, setIsGuest] = useState(false)
  const [guestName, setGuestName] = useState("")
  const [photo, setPhoto] = useState("")
  const [category, setCategory] = useState<WasteCategory | "">("")
  const [description, setDescription] = useState("")
  const [location, setLocation] = useState("")
  const [severity, setSeverity] = useState<Severity | "">("")
  const [errors, setErrors] = useState<Errors>({})
  const [submitting, setSubmitting] = useState(false)
  const [created, setCreated] = useState<Report | null>(null)
  const [copied, setCopied] = useState(false)

  function validate(): Errors {
    const e: Errors = {}
    if (!photo) e.photo = "Please upload a photograph of the waste."
    if (!category) e.category = "Select a waste category."
    if (description.trim().length < 10) e.description = "Describe the issue in at least 10 characters."
    if (location.trim().length < 5) e.location = "Enter a landmark or address so the team can find it."
    if (!severity) e.severity = "Select a severity level."
    return e
  }

  function handleSubmit(ev: React.FormEvent) {
    ev.preventDefault()
    const e = validate()
    setErrors(e)
    if (Object.keys(e).length > 0) {
      toast.error("Please complete the highlighted fields.")
      return
    }
    setSubmitting(true)
    try {
      const report = submitReport({
        category: category as WasteCategory,
        description,
        location,
        severity: severity as Severity,
        photo,
        isGuest,
        reporterName: guestName,
      })
      setCreated(report)
      window.scrollTo({ top: 0, behavior: "smooth" })
    } catch {
      toast.error("Report could not be saved. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  function reset() {
    setPhoto("")
    setCategory("")
    setDescription("")
    setLocation("")
    setSeverity("")
    setErrors({})
    setCreated(null)
    setCopied(false)
  }

  if (created) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center gap-6 rounded-3xl border bg-card p-8 text-center shadow-sm">
        <span className="flex size-14 items-center justify-center rounded-full bg-secondary text-fresh">
          <CheckCircle2 className="size-7" aria-hidden />
        </span>
        <div className="flex flex-col gap-2">
          <h1 className="font-display text-2xl font-semibold">Report submitted</h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Your report has been sent to the municipal ward team with status <strong>Submitted</strong>. Save your
            Report ID to track progress{created.isGuest ? " — guest reports can only be found with this ID" : ""}.
          </p>
        </div>
        <div className="flex w-full items-center justify-between gap-3 rounded-2xl bg-muted px-5 py-4">
          <div className="flex flex-col items-start">
            <span className="text-xs text-muted-foreground">Report ID</span>
            <span className="font-mono text-lg font-semibold tracking-tight">{created.id}</span>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(created.id)
                setCopied(true)
              } catch {
                toast.error("Copy failed. Please note the ID manually.")
              }
            }}
          >
            {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
            {copied ? "Copied" : "Copy"}
          </Button>
        </div>
        <div className="flex w-full flex-col gap-2 sm:flex-row">
          <Button className="flex-1" onClick={() => navigate("track", created.id)}>
            View & track report
          </Button>
          <Button variant="outline" className="flex-1" onClick={reset}>
            Submit another
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Citizen"
        title="Report a waste spot"
        description="Add a clear photo, choose the category and describe where it is. All fields are required."
      />

      <form onSubmit={handleSubmit} noValidate className="grid gap-6 lg:grid-cols-5">
        <div className="flex flex-col gap-6 rounded-2xl border bg-card p-5 shadow-sm md:p-6 lg:col-span-3">
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-sm font-medium">Submit as</legend>
            <div className="grid grid-cols-2 gap-2">
              {[
                { guest: false, label: CITIZEN_NAME, hint: "Earn Eco Points" },
                { guest: true, label: "Guest", hint: "No account needed" },
              ].map((o) => (
                <button
                  key={o.label}
                  type="button"
                  aria-pressed={isGuest === o.guest}
                  onClick={() => setIsGuest(o.guest)}
                  className={cn(
                    "flex flex-col items-start rounded-xl border p-3 text-left transition-colors",
                    isGuest === o.guest ? "border-fresh bg-secondary" : "hover:bg-muted",
                  )}
                >
                  <span className="text-sm font-medium">{o.label}</span>
                  <span className="text-xs text-muted-foreground">{o.hint}</span>
                </button>
              ))}
            </div>
            {isGuest && (
              <div className="mt-2 flex flex-col gap-2">
                <Label htmlFor="guest-name">Your name (optional)</Label>
                <Input
                  id="guest-name"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Leave blank to stay anonymous"
                  maxLength={60}
                />
              </div>
            )}
          </fieldset>

          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-sm font-medium">Waste category</legend>
            <div className="flex flex-wrap gap-2">
              {WASTE_CATEGORIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={category === c}
                  onClick={() => setCategory(c)}
                  className={cn(
                    "rounded-full border px-3.5 py-1.5 text-sm transition-colors",
                    category === c ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-muted",
                  )}
                >
                  {c}
                </button>
              ))}
            </div>
            {errors.category && <p className="text-xs text-destructive">{errors.category}</p>}
          </fieldset>

          <div className="flex flex-col gap-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Plastic waste dumped next to the drain for 3 days, drain partly blocked."
              rows={4}
              maxLength={500}
              aria-invalid={!!errors.description}
              aria-describedby={errors.description ? "description-error" : undefined}
            />
            {errors.description && (
              <p id="description-error" className="text-xs text-destructive">
                {errors.description}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="location">Location</Label>
            <Input
              id="location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Landmark, street, ward or area"
              maxLength={160}
              aria-invalid={!!errors.location}
              aria-describedby="location-hint"
            />
            <p id="location-hint" className={cn("text-xs", errors.location ? "text-destructive" : "text-muted-foreground")}>
              {errors.location ?? "Entered manually. Automatic GPS detection is not part of this prototype."}
            </p>
          </div>

          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-sm font-medium">Severity</legend>
            <div className="grid grid-cols-3 gap-2">
              {SEVERITIES.map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={severity === s}
                  onClick={() => setSeverity(s)}
                  className={cn(
                    "rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors",
                    severity === s
                      ? s === "High"
                        ? "border-destructive bg-destructive/10 text-destructive"
                        : "border-primary bg-secondary text-primary"
                      : "hover:bg-muted",
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
            {errors.severity && <p className="text-xs text-destructive">{errors.severity}</p>}
          </fieldset>
        </div>

        <div className="flex flex-col gap-4 lg:col-span-2">
          <div className="rounded-2xl border bg-card p-5 shadow-sm md:p-6">
            <ImageUpload label="Waste photograph" value={photo} onChange={setPhoto} error={errors.photo} />
          </div>
          <p className="flex items-start gap-2 rounded-xl bg-muted p-4 text-xs leading-relaxed text-muted-foreground">
            <Info className="mt-0.5 size-4 shrink-0 text-fresh" aria-hidden />
            Photos are reviewed by the municipal officer. Automatic image classification is a planned feature and is
            not active in this prototype.
          </p>
          <Button type="submit" size="lg" disabled={submitting}>
            {submitting && <Loader2 className="animate-spin" aria-hidden />}
            Submit report
          </Button>
        </div>
      </form>
    </div>
  )
}

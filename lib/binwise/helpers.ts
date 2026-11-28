import type { ReportStatus } from "./types"

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024

/** Downscales an uploaded image to a compact JPEG data URL so it fits in localStorage. */
export function readImageFile(file: File, maxSize = 900): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) return reject(new Error("Please choose an image file (JPG, PNG or WebP)."))
    if (file.size > MAX_UPLOAD_BYTES) return reject(new Error("Image is larger than 10 MB. Please choose a smaller photo."))
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const scale = Math.min(1, maxSize / Math.max(img.width, img.height))
      const canvas = document.createElement("canvas")
      canvas.width = Math.round(img.width * scale)
      canvas.height = Math.round(img.height * scale)
      const ctx = canvas.getContext("2d")
      if (!ctx) {
        URL.revokeObjectURL(url)
        return reject(new Error("Could not process this image."))
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(url)
      resolve(canvas.toDataURL("image/jpeg", 0.72))
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error("This file could not be read as an image."))
    }
    img.src = url
  })
}

export function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })
}

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
}

export const STATUS_TONE: Record<ReportStatus, string> = {
  Submitted: "bg-muted text-foreground border-border",
  "Under Review": "bg-secondary text-secondary-foreground border-border",
  Verified: "bg-fresh/15 text-primary border-fresh/30",
  Assigned: "bg-lime/40 text-foreground border-lime",
  "In Progress": "bg-lime text-foreground border-lime",
  "Completed – Awaiting Verification": "bg-card text-primary border-primary",
  Resolved: "bg-primary text-primary-foreground border-primary",
  Rejected: "bg-destructive/10 text-destructive border-destructive/30",
}

export const LEVELS = [
  { name: "Eco Starter", min: 0 },
  { name: "Green Explorer", min: 50 },
  { name: "Eco Contributor", min: 150 },
  { name: "Green Guardian", min: 300 },
  { name: "Eco Champion", min: 500 },
  { name: "Planet Protector", min: 800 },
] as const

export function getLevel(points: number) {
  let index = 0
  LEVELS.forEach((l, i) => {
    if (points >= l.min) index = i
  })
  const current = LEVELS[index]
  const next = LEVELS[index + 1]
  const progress = next ? ((points - current.min) / (next.min - current.min)) * 100 : 100
  return { index, current, next, progress: Math.min(100, Math.max(0, progress)) }
}

export type Role = "citizen" | "authority" | "worker" | "admin"

export const WASTE_CATEGORIES = [
  "Plastic",
  "Organic",
  "Electronic",
  "Construction debris",
  "Household waste",
  "Mixed waste",
  "Other",
] as const
export type WasteCategory = (typeof WASTE_CATEGORIES)[number]

export const SEVERITIES = ["Low", "Medium", "High"] as const
export type Severity = (typeof SEVERITIES)[number]

export const PRIORITIES = ["Low", "Normal", "High", "Urgent"] as const
export type Priority = (typeof PRIORITIES)[number]

export const REPORT_FLOW = [
  "Submitted",
  "Under Review",
  "Verified",
  "Assigned",
  "In Progress",
  "Completed – Awaiting Verification",
  "Resolved",
] as const
export type ReportStatus = (typeof REPORT_FLOW)[number] | "Rejected"

export interface HistoryEntry {
  status: ReportStatus
  at: string
  by: string
  note?: string
}

export interface Report {
  id: string
  category: WasteCategory
  description: string
  location: string
  severity: Severity
  priority: Priority
  photo: string
  status: ReportStatus
  reporterName: string
  isGuest: boolean
  createdAt: string
  updatedAt: string
  assignedWorkerId?: string
  acceptedAt?: string
  afterPhoto?: string
  completionRemarks?: string
  rejectionReason?: string
  history: HistoryEntry[]
}

export interface Worker {
  id: string
  name: string
  zone: string
}

export const DONATION_CATEGORIES = [
  "Clothes",
  "Books",
  "Furniture",
  "Electronics",
  "Plastic",
  "Paper",
  "Metal",
  "Other reusable materials",
] as const
export type DonationCategory = (typeof DONATION_CATEGORIES)[number]

export const ITEM_CONDITIONS = ["Like new", "Good", "Fair", "For recycling only"] as const
export type ItemCondition = (typeof ITEM_CONDITIONS)[number]

export const DONATION_FLOW = ["Available", "Requested", "Pickup Scheduled", "Collected", "Completed"] as const
export type DonationStatus = (typeof DONATION_FLOW)[number]

export interface Donation {
  id: string
  name: string
  category: DonationCategory
  description: string
  condition: ItemCondition
  location: string
  image: string
  status: DonationStatus
  ownerName: string
  isOwnListing: boolean
  interestedOrg?: string
  pickupDate?: string
  createdAt: string
}

export interface PointsEntry {
  key: string
  points: number
  label: string
  at: string
}

export interface ActivityEntry {
  id: string
  at: string
  role: Role
  message: string
}

export interface BinWiseState {
  version: number
  reports: Report[]
  donations: Donation[]
  points: PointsEntry[]
  activity: ActivityEntry[]
  reportCounter: number
  myReportIds: string[]
}

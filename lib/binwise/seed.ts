import type { BinWiseState, Donation, Report, Worker } from "./types"

export const CITIZEN_NAME = "Aarav Sharma"
export const AUTHORITY_NAME = "Ward Officer (Demo)"
export const ADMIN_NAME = "Platform Admin (Demo)"
export const STATE_VERSION = 1

export const WORKERS: Worker[] = [
  { id: "W-101", name: "Ramesh Oraon", zone: "Ward 12 · Lalpur" },
  { id: "W-102", name: "Sunita Kumari", zone: "Ward 18 · Doranda" },
  { id: "W-103", name: "Imran Ansari", zone: "Ward 7 · Kanke Road" },
]

export const DEMO_ORGS = ["Green Hands NGO (Demo)", "ReCycle Hub (Demo)", "Book Bank Trust (Demo)"]

const year = new Date().getFullYear()
export const reportId = (n: number) => `BW-RNC-${year}-${String(n).padStart(5, "0")}`

const daysAgo = (d: number, h = 0) => new Date(Date.now() - d * 86400000 - h * 3600000).toISOString()

function seedReports(): Report[] {
  return [
    {
      id: reportId(118),
      category: "Plastic",
      description: "Plastic bottles and wrappers dumped next to the open drain. Drain partly blocked.",
      location: "Near Lalpur Chowk, opposite medical store, Ranchi",
      severity: "High",
      priority: "High",
      photo: "/images/report-plastic.png",
      status: "Resolved",
      reporterName: "Aarav Sharma",
      isGuest: false,
      createdAt: daysAgo(6),
      updatedAt: daysAgo(2),
      assignedWorkerId: "W-101",
      acceptedAt: daysAgo(4, 20),
      afterPhoto: "/images/after-clean.png",
      completionRemarks: "Waste cleared, drain mouth cleaned and bin placed nearby.",
      history: [
        { status: "Submitted", at: daysAgo(6), by: "Aarav Sharma" },
        { status: "Under Review", at: daysAgo(5, 20), by: "Ward Officer (Demo)" },
        { status: "Verified", at: daysAgo(5, 18), by: "Ward Officer (Demo)" },
        { status: "Assigned", at: daysAgo(5, 10), by: "Ward Officer (Demo)", note: "Assigned to Ramesh Oraon" },
        { status: "In Progress", at: daysAgo(4, 18), by: "Ramesh Oraon" },
        { status: "Completed – Awaiting Verification", at: daysAgo(3), by: "Ramesh Oraon" },
        { status: "Resolved", at: daysAgo(2), by: "Ward Officer (Demo)", note: "Completion verified on site photo." },
      ],
    },
    {
      id: reportId(121),
      category: "Construction debris",
      description: "Broken bricks and cement rubble left on the empty plot for over two weeks.",
      location: "Plot behind Doranda Market, Ranchi",
      severity: "Medium",
      priority: "Normal",
      photo: "/images/report-debris.png",
      status: "Assigned",
      reporterName: "Priya Singh",
      isGuest: false,
      createdAt: daysAgo(3),
      updatedAt: daysAgo(1),
      assignedWorkerId: "W-102",
      history: [
        { status: "Submitted", at: daysAgo(3), by: "Priya Singh" },
        { status: "Under Review", at: daysAgo(2, 12), by: "Ward Officer (Demo)" },
        { status: "Verified", at: daysAgo(2, 10), by: "Ward Officer (Demo)" },
        { status: "Assigned", at: daysAgo(1), by: "Ward Officer (Demo)", note: "Assigned to Sunita Kumari" },
      ],
    },
    {
      id: reportId(122),
      category: "Organic",
      description: "Vegetable waste piling up at the market corner, attracting stray animals.",
      location: "Kanke Road vegetable market, east gate, Ranchi",
      severity: "Medium",
      priority: "Normal",
      photo: "/images/report-organic.png",
      status: "Under Review",
      reporterName: "Guest",
      isGuest: true,
      createdAt: daysAgo(1, 6),
      updatedAt: daysAgo(1),
      history: [
        { status: "Submitted", at: daysAgo(1, 6), by: "Guest" },
        { status: "Under Review", at: daysAgo(1), by: "Ward Officer (Demo)" },
      ],
    },
    {
      id: reportId(124),
      category: "Electronic",
      description: "Old monitor, keyboards and cables dumped on the footpath corner.",
      location: "Main Road lane 3, near Sujata Chowk, Ranchi",
      severity: "Low",
      priority: "Normal",
      photo: "/images/report-ewaste.png",
      status: "Submitted",
      reporterName: "Aarav Sharma",
      isGuest: false,
      createdAt: daysAgo(0, 5),
      updatedAt: daysAgo(0, 5),
      history: [{ status: "Submitted", at: daysAgo(0, 5), by: "Aarav Sharma" }],
    },
  ]
}

function seedDonations(): Donation[] {
  return [
    {
      id: "DN-0031",
      name: "School textbooks (Class 8–10)",
      category: "Books",
      description: "Around 15 NCERT textbooks and a few novels. Clean, no torn pages.",
      condition: "Good",
      location: "Lalpur, Ranchi",
      image: "/images/donate-books.png",
      status: "Available",
      ownerName: "Aarav Sharma",
      isOwnListing: true,
      createdAt: daysAgo(4),
    },
    {
      id: "DN-0032",
      name: "Winter clothes bundle",
      category: "Clothes",
      description: "Sweaters, shirts and two jackets. Washed and folded.",
      condition: "Like new",
      location: "Doranda, Ranchi",
      image: "/images/donate-clothes.png",
      status: "Requested",
      ownerName: "Neha Gupta",
      isOwnListing: false,
      interestedOrg: "Green Hands NGO (Demo)",
      createdAt: daysAgo(5),
    },
    {
      id: "DN-0033",
      name: "Wooden study chair",
      category: "Furniture",
      description: "Sturdy chair, minor scratches on the back rest.",
      condition: "Fair",
      location: "Kanke Road, Ranchi",
      image: "/images/donate-chair.png",
      status: "Pickup Scheduled",
      ownerName: "Rohit Mahto",
      isOwnListing: false,
      interestedOrg: "ReCycle Hub (Demo)",
      pickupDate: new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10),
      createdAt: daysAgo(7),
    },
  ]
}

export function createSeedState(): BinWiseState {
  return {
    version: STATE_VERSION,
    reports: seedReports(),
    donations: seedDonations(),
    points: [
      { key: `report-verified:${reportId(118)}`, points: 20, label: "Report verified", at: daysAgo(5, 18) },
      { key: `report-resolved:${reportId(118)}`, points: 30, label: "Report resolved", at: daysAgo(2) },
    ],
    activity: [],
    reportCounter: 124,
    myReportIds: [reportId(118), reportId(124)],
  }
}

"use client"

import { useState } from "react"
import { Gift, MapPin, Plus } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import { POINT_RULES, useBinWise } from "@/lib/binwise/store"
import { DEMO_ORGS } from "@/lib/binwise/seed"
import { formatDate } from "@/lib/binwise/helpers"
import {
  DONATION_CATEGORIES,
  DONATION_FLOW,
  ITEM_CONDITIONS,
  type Donation,
  type DonationCategory,
  type DonationStatus,
  type ItemCondition,
} from "@/lib/binwise/types"
import { EmptyState, ImageUpload, PageHeader } from "./shared"

type Perspective = "citizen" | "org"

const DONATION_TONE: Record<DonationStatus, string> = {
  Available: "bg-secondary text-primary",
  Requested: "bg-lime/40 text-foreground",
  "Pickup Scheduled": "bg-lime text-foreground",
  Collected: "bg-fresh/15 text-primary",
  Completed: "bg-primary text-primary-foreground",
}

export function Donations({ defaultPerspective }: { defaultPerspective: Perspective }) {
  const { state } = useBinWise()
  const [perspective, setPerspective] = useState<Perspective>(defaultPerspective)
  const [org, setOrg] = useState(DEMO_ORGS[0])
  const [category, setCategory] = useState("all")
  const [formOpen, setFormOpen] = useState(false)

  const list = state.donations.filter((d) => category === "all" || d.category === category)
  const mine = list.filter((d) => d.isOwnListing)
  const others = list.filter((d) => !d.isOwnListing)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Donate & Recycle"
        title="Give reusable items a second life"
        description="Citizens list items they no longer need. Demo NGOs and recyclers request them, schedule pickup and confirm collection."
        action={
          perspective === "citizen" ? (
            <Button onClick={() => setFormOpen(true)}>
              <Plus aria-hidden /> List an item
            </Button>
          ) : undefined
        }
      />

      <div className="flex flex-col gap-3 rounded-2xl border bg-card p-4 shadow-sm md:flex-row md:items-center md:justify-between">
        <div role="radiogroup" aria-label="View listings as" className="flex gap-1 rounded-xl bg-muted p-1">
          {(
            [
              { id: "citizen", label: "Citizen view" },
              { id: "org", label: "NGO / Recycler view" },
            ] as const
          ).map((p) => (
            <button
              key={p.id}
              type="button"
              role="radio"
              aria-checked={perspective === p.id}
              onClick={() => setPerspective(p.id)}
              className={cn(
                "rounded-lg px-3 py-1.5 text-sm font-medium",
                perspective === p.id ? "bg-card text-primary shadow-sm" : "text-muted-foreground",
              )}
            >
              {p.label}
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          {perspective === "org" && (
            <Select value={org} onValueChange={setOrg}>
              <SelectTrigger className="w-full sm:w-60" aria-label="Acting as organisation">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DEMO_ORGS.map((o) => (
                  <SelectItem key={o} value={o}>
                    {o}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="w-full sm:w-52" aria-label="Filter by category">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {DONATION_CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {perspective === "citizen" ? (
        <>
          <ListingSection title="My listings" items={mine} perspective="citizen" org={org} empty="List an item to see it here." />
          <ListingSection title="Other listings near you" items={others} perspective="citizen" org={org} empty="No other listings in this category." />
        </>
      ) : (
        <ListingSection title="All listings" items={list} perspective="org" org={org} empty="No listings in this category." />
      )}

      <NewListingDialog open={formOpen} onOpenChange={setFormOpen} />
    </div>
  )
}

function ListingSection(props: { title: string; items: Donation[]; perspective: Perspective; org: string; empty: string }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="font-display text-lg font-semibold">{props.title}</h2>
      {props.items.length === 0 ? (
        <EmptyState icon={<Gift className="size-6" />} title="Nothing here yet" description={props.empty} />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {props.items.map((d) => (
            <DonationCard key={d.id} donation={d} perspective={props.perspective} org={props.org} />
          ))}
        </ul>
      )}
    </section>
  )
}

function DonationCard({ donation: d, perspective, org }: { donation: Donation; perspective: Perspective; org: string }) {
  const { advanceDonation } = useBinWise()
  const [pickupDate, setPickupDate] = useState("")
  const step = DONATION_FLOW.indexOf(d.status)
  const today = new Date().toISOString().slice(0, 10)

  let action: React.ReactNode = null
  if (perspective === "org") {
    if (d.status === "Available") {
      action = (
        <Button
          size="sm"
          onClick={() => {
            advanceDonation(d.id, { interestedOrg: org })
            toast.success(`Interest sent to ${d.ownerName}`)
          }}
        >
          Request this item
        </Button>
      )
    } else if (d.status === "Requested" && d.interestedOrg === org) {
      action = (
        <div className="flex flex-col gap-2">
          <Label htmlFor={`date-${d.id}`} className="text-xs">
            Pickup date
          </Label>
          <div className="flex gap-2">
            <Input id={`date-${d.id}`} type="date" min={today} value={pickupDate} onChange={(e) => setPickupDate(e.target.value)} />
            <Button
              size="sm"
              disabled={!pickupDate}
              onClick={() => {
                advanceDonation(d.id, { pickupDate })
                toast.success("Pickup scheduled")
              }}
            >
              Schedule
            </Button>
          </div>
        </div>
      )
    } else if (d.status === "Pickup Scheduled" && d.interestedOrg === org) {
      action = (
        <Button size="sm" onClick={() => advanceDonation(d.id)}>
          Mark collected
        </Button>
      )
    } else if (d.interestedOrg && d.interestedOrg !== org && d.status !== "Completed") {
      action = <p className="text-xs text-muted-foreground">Reserved by {d.interestedOrg}</p>
    } else if (d.status === "Collected") {
      action = <p className="text-xs text-muted-foreground">Awaiting donor confirmation</p>
    }
  } else if (d.isOwnListing) {
    if (d.status === "Available") action = <p className="text-xs text-muted-foreground">Waiting for an NGO or recycler to request it.</p>
    if (d.status === "Requested") action = <p className="text-xs text-muted-foreground">{d.interestedOrg} is arranging a pickup date.</p>
    if (d.status === "Pickup Scheduled") action = <p className="text-xs text-muted-foreground">Keep the item ready for pickup.</p>
    if (d.status === "Collected")
      action = (
        <Button
          size="sm"
          onClick={() => {
            advanceDonation(d.id)
            toast.success(`Donation completed · +${POINT_RULES.donationCompleted} Eco Points`)
          }}
        >
          Confirm handover
        </Button>
      )
  }

  return (
    <li className="flex flex-col overflow-hidden rounded-2xl border bg-card shadow-sm">
      <img src={d.image || "/placeholder.svg"} alt={d.name} className="aspect-[4/3] w-full object-cover" />
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-col gap-0.5">
            <span className="text-xs text-muted-foreground">
              {d.category} · {d.condition}
            </span>
            <h3 className="font-medium leading-snug">{d.name}</h3>
          </div>
          <span className={cn("shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium", DONATION_TONE[d.status])}>{d.status}</span>
        </div>
        <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">{d.description}</p>
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <MapPin className="size-3.5 text-fresh" aria-hidden /> {d.location} · by {d.isOwnListing ? "you" : d.ownerName}
        </p>
        {d.pickupDate && d.status === "Pickup Scheduled" && (
          <p className="text-xs font-medium">Pickup on {formatDate(d.pickupDate)}</p>
        )}
        <div className="flex gap-1" aria-label={`Step ${step + 1} of ${DONATION_FLOW.length}`}>
          {DONATION_FLOW.map((s, i) => (
            <span key={s} className={cn("h-1.5 flex-1 rounded-full", i <= step ? "bg-fresh" : "bg-muted")} />
          ))}
        </div>
        {action && <div className="mt-auto pt-1">{action}</div>}
      </div>
    </li>
  )
}

function NewListingDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { addDonation } = useBinWise()
  const [name, setName] = useState("")
  const [category, setCategory] = useState<DonationCategory | "">("")
  const [condition, setCondition] = useState<ItemCondition | "">("")
  const [description, setDescription] = useState("")
  const [location, setLocation] = useState("")
  const [image, setImage] = useState("")
  const [error, setError] = useState("")

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim() || !category || !condition || description.trim().length < 5 || location.trim().length < 3 || !image) {
      setError("Please fill in every field and add a photo.")
      return
    }
    addDonation({ name: name.trim(), category, condition, description: description.trim(), location: location.trim(), image })
    toast.success("Item listed. NGOs and recyclers can now request it.")
    setName("")
    setCategory("")
    setCondition("")
    setDescription("")
    setLocation("")
    setImage("")
    setError("")
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display">List a reusable item</DialogTitle>
          <DialogDescription>Earn {POINT_RULES.donationCompleted} Eco Points once the handover is completed.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} noValidate className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="item-name">Item name</Label>
            <Input id="item-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} placeholder="e.g. Old ceiling fan" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-2">
              <Label htmlFor="item-category">Category</Label>
              <Select value={category} onValueChange={(v) => setCategory(v as DonationCategory)}>
                <SelectTrigger id="item-category" className="w-full">
                  <SelectValue placeholder="Choose" />
                </SelectTrigger>
                <SelectContent>
                  {DONATION_CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="item-condition">Condition</Label>
              <Select value={condition} onValueChange={(v) => setCondition(v as ItemCondition)}>
                <SelectTrigger id="item-condition" className="w-full">
                  <SelectValue placeholder="Choose" />
                </SelectTrigger>
                <SelectContent>
                  {ITEM_CONDITIONS.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="item-desc">Description</Label>
            <Textarea id="item-desc" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} maxLength={300} />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="item-location">Pickup location</Label>
            <Input id="item-location" value={location} onChange={(e) => setLocation(e.target.value)} maxLength={120} placeholder="Area, city" />
          </div>
          <ImageUpload label="Item photo" value={image} onChange={setImage} />
          {error && (
            <p className="text-sm text-destructive" role="alert">
              {error}
            </p>
          )}
          <Button type="submit">Publish listing</Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}

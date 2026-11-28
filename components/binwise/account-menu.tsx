"use client"

import Link from "next/link"
import { LogOut, UserRound } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { signOutAction } from "@/app/auth/actions"
import type { Account, AppRole } from "@/lib/auth/types"

const ROLE_LABEL: Record<AppRole, string> = {
  citizen: "Citizen",
  authority: "Municipal Authority",
  worker: "Field Worker",
  admin: "Administrator",
}

export function AccountMenu({ account }: { account: Account | null }) {
  if (!account) {
    return (
      <div className="flex items-center gap-2">
        <Button asChild variant="ghost" size="sm">
          <Link href="/auth/login">Log in</Link>
        </Button>
        <Button asChild size="sm">
          <Link href="/auth/sign-up">Sign up</Link>
        </Button>
      </div>
    )
  }

  const name = account.isAnonymous ? "Guest" : account.fullName || account.email || "Account"
  const initial = name.charAt(0).toUpperCase()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2" aria-label={`Account menu for ${name}`}>
          <span className="flex size-6 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground" aria-hidden>
            {account.isAnonymous ? <UserRound className="size-3.5" /> : initial}
          </span>
          <span className="max-w-32 truncate">{name}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel className="flex flex-col gap-0.5">
          <span className="truncate font-medium">{name}</span>
          {account.email && !account.isAnonymous && (
            <span className="truncate text-xs font-normal text-muted-foreground">{account.email}</span>
          )}
          <span className="text-xs font-normal text-muted-foreground">
            {account.isAnonymous ? "Guest session on this device" : `Role: ${ROLE_LABEL[account.role]}`}
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {account.isAnonymous && (
          <DropdownMenuItem asChild>
            <Link href="/auth/sign-up">Create an account</Link>
          </DropdownMenuItem>
        )}
        <form action={signOutAction}>
          <DropdownMenuItem asChild>
            <button type="submit" className="w-full">
              <LogOut aria-hidden />
              {account.isAnonymous ? "End guest session" : "Log out"}
            </button>
          </DropdownMenuItem>
        </form>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

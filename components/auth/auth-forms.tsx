"use client"

import { useActionState } from "react"
import { useFormStatus } from "react-dom"
import { UserRound } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Spinner } from "@/components/ui/spinner"
import { continueAsGuestAction, signInAction, signUpAction } from "@/app/auth/actions"
import type { AuthFormState } from "@/lib/auth/types"

const initial: AuthFormState = {}

function SubmitButton({ children, variant }: { children: React.ReactNode; variant?: "default" | "outline" }) {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" variant={variant} disabled={pending} aria-disabled={pending} className="w-full">
      {pending && <Spinner aria-hidden />}
      {children}
    </Button>
  )
}

function FormError({ id, message }: { id: string; message?: string }) {
  if (!message) return null
  return (
    <p id={id} role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
      {message}
    </p>
  )
}

export function LoginForm({ next }: { next: string }) {
  const [state, action] = useActionState(signInAction, initial)
  return (
    <form action={action} className="flex flex-col gap-4" aria-describedby={state.error ? "login-error" : undefined}>
      <input type="hidden" name="next" value={next} />
      <div className="flex flex-col gap-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" autoComplete="email" required defaultValue={state.email} key={state.email} />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="password">Password</Label>
        <Input id="password" name="password" type="password" autoComplete="current-password" required />
      </div>
      <FormError id="login-error" message={state.error} />
      <SubmitButton>Log in</SubmitButton>
    </form>
  )
}

export function SignUpForm({ next }: { next: string }) {
  const [state, action] = useActionState(signUpAction, initial)
  return (
    <form action={action} className="flex flex-col gap-4" aria-describedby={state.error ? "signup-error" : undefined}>
      <input type="hidden" name="next" value={next} />
      <div className="flex flex-col gap-2">
        <Label htmlFor="full_name">Full name</Label>
        <Input id="full_name" name="full_name" autoComplete="name" required maxLength={120} defaultValue={state.fullName} key={`n-${state.fullName}`} />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" autoComplete="email" required defaultValue={state.email} key={`e-${state.email}`} />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          maxLength={72}
          aria-describedby="password-hint"
        />
        <p id="password-hint" className="text-xs text-muted-foreground">
          At least 8 characters.
        </p>
      </div>
      <FormError id="signup-error" message={state.error} />
      <SubmitButton>Create account</SubmitButton>
    </form>
  )
}

export function GuestForm({ next }: { next: string }) {
  const [state, action] = useActionState(continueAsGuestAction, initial)
  return (
    <form action={action} className="flex flex-col gap-2">
      <input type="hidden" name="next" value={next} />
      <SubmitButton variant="outline">
        <UserRound aria-hidden />
        Continue as guest
      </SubmitButton>
      <p className="text-xs leading-relaxed text-muted-foreground">
        Report first, register optionally. Guest sessions stay on this device only.
      </p>
      <FormError id="guest-error" message={state.error} />
    </form>
  )
}

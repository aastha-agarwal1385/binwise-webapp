"use server"

import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { safeNextPath } from "@/lib/auth/safe-redirect"
import type { AuthFormState } from "@/lib/auth/types"

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const RATE_LIMITED = new Set(["over_email_send_rate_limit", "over_request_rate_limit", "over_sms_send_rate_limit"])

function readField(formData: FormData, name: string) {
  const value = formData.get(name)
  return typeof value === "string" ? value : ""
}

async function callbackUrl() {
  if (process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL) return process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL
  const h = await headers()
  const host = h.get("x-forwarded-host") ?? h.get("host")
  const proto = h.get("x-forwarded-proto") ?? "https"
  return `${proto}://${host}/auth/callback`
}

export async function signUpAction(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const email = readField(formData, "email").trim().toLowerCase()
  const password = readField(formData, "password")
  const fullName = readField(formData, "full_name").trim()
  const next = safeNextPath(readField(formData, "next"))
  const keep = { email, fullName }

  if (!EMAIL_PATTERN.test(email) || email.length > 254) return { ...keep, error: "Enter a valid email address." }
  if (fullName.length < 1 || fullName.length > 120) return { ...keep, error: "Enter your name (up to 120 characters)." }
  if (password.length < 8 || password.length > 72) return { ...keep, error: "Password must be 8–72 characters." }

  const supabase = await createClient()
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: await callbackUrl(),
      // Display name only. Role is never read from metadata.
      data: { full_name: fullName },
    },
  })

  if (error) {
    console.error("[auth] sign-up failed:", error.code, error.message)
    if (error.code === "weak_password") return { ...keep, error: "That password is too weak. Try a longer one." }
    if (error.code && RATE_LIMITED.has(error.code)) return { ...keep, error: "Too many attempts. Please wait a few minutes and try again." }
    if (error.code === "email_address_invalid") return { ...keep, error: "This email address can't be used. Try another." }
    // Existing-account and other credential signals get the same neutral outcome.
    if (error.code === "user_already_exists" || error.code === "email_exists") redirect("/auth/sign-up-success")
    return { ...keep, error: "Something went wrong creating your account. Please try again." }
  }

  if (data.session) redirect(next)
  redirect("/auth/sign-up-success")
}

export async function signInAction(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const email = readField(formData, "email").trim().toLowerCase()
  const password = readField(formData, "password")
  const next = safeNextPath(readField(formData, "next"))

  if (!EMAIL_PATTERN.test(email) || password.length === 0) return { email, error: "Enter your email and password." }

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({ email, password })

  if (error) {
    console.error("[auth] sign-in failed:", error.code, error.message)
    if (error.code === "email_not_confirmed") return { email, error: "Please confirm your email first. Check your inbox for the link." }
    if (error.code && RATE_LIMITED.has(error.code)) return { email, error: "Too many attempts. Please wait a few minutes and try again." }
    if (error.code === "invalid_credentials" || error.status === 400) return { email, error: "Invalid email or password." }
    return { email, error: "We couldn't sign you in right now. Please try again." }
  }

  redirect(next)
}

export async function continueAsGuestAction(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const next = safeNextPath(readField(formData, "next"))
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (user) redirect(next)

  const { error } = await supabase.auth.signInAnonymously()
  if (error) {
    console.error("[auth] anonymous sign-in failed:", error.code, error.message)
    if (error.code === "anonymous_provider_disabled") return { error: "Guest access isn't enabled yet. Please sign up or log in." }
    if (error.code && RATE_LIMITED.has(error.code)) return { error: "Too many guest sessions from this network. Please try again later." }
    return { error: "We couldn't start a guest session. Please try again." }
  }

  redirect(next)
}

export async function signOutAction() {
  const supabase = await createClient()
  const { error } = await supabase.auth.signOut()
  if (error) console.error("[auth] sign-out failed:", error.code, error.message)
  redirect("/")
}

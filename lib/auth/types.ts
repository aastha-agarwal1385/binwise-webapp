export type AppRole = "citizen" | "authority" | "worker" | "admin"

export type Account = {
  id: string
  email: string | null
  fullName: string | null
  role: AppRole
  isAnonymous: boolean
}

export type AuthFormState = {
  error?: string
  email?: string
  fullName?: string
}

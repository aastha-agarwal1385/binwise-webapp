/**
 * Phase 1 auth + RLS integration test against the connected Supabase project.
 * Run: set -a; . ./.env.development.local; set +a; node scripts/test-phase1-auth.cjs
 *
 * The service-role key is used ONLY here (a local dev script) to create
 * pre-confirmed test users and clean them up. Every permission check runs
 * through the public anon key as a real signed-in user.
 */
const { createClient } = require("@supabase/supabase-js")

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL
const ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
const SERVICE = process.env.SUPABASE_SERVICE_ROLE_KEY
if (!URL || !ANON || !SERVICE) {
  console.error("Missing Supabase env vars. Source .env.development.local first.")
  process.exit(2)
}

const opts = { auth: { persistSession: false, autoRefreshToken: false } }
const admin = createClient(URL, SERVICE, opts)
const fresh = () => createClient(URL, ANON, opts)

const results = []
const check = (name, pass, detail = "") => {
  results.push({ name, pass })
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`)
}

const tag = Date.now().toString(36)
const PW = "Test-Pass-" + tag + "!x"
const created = []

async function makeUser(label, metadata) {
  const email = `binwise.p1.${label}.${tag}@binwise-test.dev`
  const { data, error } = await admin.auth.admin.createUser({ email, password: PW, email_confirm: true, user_metadata: metadata })
  if (error) throw error
  created.push(data.user.id)
  return { id: data.user.id, email }
}

async function signIn(u) {
  const c = fresh()
  const { error } = await c.auth.signInWithPassword({ email: u.email, password: PW })
  if (error) throw error
  return c
}

;(async () => {
  try {
    const A = await makeUser("a", { full_name: "Asha Test", role: "admin" })
    const B = await makeUser("b", { full_name: "Bimal Test" })

    const { data: profs } = await admin.from("profiles").select("id, full_name, role, is_anonymous").in("id", [A.id, B.id])
    const pa = profs.find((p) => p.id === A.id)
    const pb = profs.find((p) => p.id === B.id)
    check("Profile auto-created on signup (trigger)", !!pa && !!pb)
    check("New user defaults to citizen", pa?.role === "citizen" && pb?.role === "citizen")
    check("Metadata role 'admin' ignored at signup", pa?.role === "citizen")
    check("full_name copied from signup metadata", pa?.full_name === "Asha Test", pa?.full_name)
    check("Permanent user is_anonymous = false", pa?.is_anonymous === false)

    const ca = await signIn(A)
    const { data: who } = await ca.auth.getUser()
    check("Email/password login returns a session", who.user?.id === A.id)

    const { data: allA } = await ca.from("profiles").select("id, role")
    check("User sees only own profile", allA?.length === 1 && allA[0].id === A.id, `rows=${allA?.length}`)
    const { data: otherRow } = await ca.from("profiles").select("id").eq("id", B.id)
    check("User cannot read another user's profile", (otherRow ?? []).length === 0)

    const r1 = await ca.from("profiles").update({ role: "admin" }).eq("id", A.id)
    check("User cannot update own role", !!r1.error, r1.error?.code)
    const r1b = await ca.from("profiles").update({ is_anonymous: true }).eq("id", A.id)
    check("User cannot update is_anonymous", !!r1b.error, r1b.error?.code)

    const r2 = await ca.from("profiles").update({ full_name: "Asha Renamed" }).eq("id", A.id).select("full_name")
    check("User can update own full_name", !r2.error && r2.data?.[0]?.full_name === "Asha Renamed", r2.error?.message)

    const r3 = await ca.from("profiles").update({ full_name: "hacked" }).eq("id", B.id).select("id")
    const { data: bAfter } = await admin.from("profiles").select("full_name").eq("id", B.id).single()
    check("User cannot modify another user's profile", (r3.data ?? []).length === 0 && bAfter.full_name === "Bimal Test")

    const r4 = await ca.from("profiles").insert({ id: A.id, role: "admin" })
    check("User cannot insert profiles", !!r4.error, r4.error?.code)
    const r5 = await ca.from("profiles").delete().eq("id", A.id)
    const { count: aStill } = await admin.from("profiles").select("id", { count: "exact", head: true }).eq("id", A.id)
    check("User cannot delete profiles", aStill === 1, r5.error?.code)

    await ca.auth.updateUser({ data: { role: "admin" } })
    const r6 = await ca.rpc("set_user_role", { target_user: B.id, new_role: "worker" })
    check("Non-admin cannot call set_user_role (even with metadata role=admin)", !!r6.error, r6.error?.message)
    const r6b = await ca.rpc("set_user_role", { target_user: A.id, new_role: "admin" })
    check("Non-admin cannot self-promote via RPC", !!r6b.error)

    const nobody = fresh()
    const r7 = await nobody.from("profiles").select("id")
    check("Signed-out client cannot read profiles", !!r7.error || (r7.data ?? []).length === 0, r7.error?.code)
    const r7b = await nobody.rpc("set_user_role", { target_user: B.id, new_role: "admin" })
    check("Signed-out client cannot call set_user_role", !!r7b.error)

    const pr = await admin.from("profiles").update({ role: "admin" }).eq("id", A.id)
    check("Server-side admin bootstrap (service role) works", !pr.error, pr.error?.message)
    const ca2 = await signIn(A)
    const r8 = await ca2.rpc("set_user_role", { target_user: B.id, new_role: "worker" })
    const { data: bRole } = await admin.from("profiles").select("role").eq("id", B.id).single()
    check("Admin can change another user's role", !r8.error && bRole.role === "worker", r8.error?.message)
    const r9 = await ca2.rpc("set_user_role", { target_user: A.id, new_role: "citizen" })
    check("Admin cannot change own role", !!r9.error)
    const { data: adminView } = await ca2.from("profiles").select("id").in("id", [A.id, B.id])
    check("Admin can read other profiles", adminView?.length === 2)
    const r10 = await ca2.from("profiles").update({ role: "authority" }).eq("id", B.id)
    check("Admin cannot bypass RPC with a direct role update", !!r10.error)

    const cb = await signIn(B)
    const r11 = await cb.rpc("set_user_role", { target_user: B.id, new_role: "admin" })
    check("Promoted worker cannot self-escalate", !!r11.error)

    const guest = fresh()
    const g = await guest.auth.signInAnonymously()
    if (g.error?.code === "anonymous_provider_disabled") {
      console.log("SKIP  Anonymous sign-in -- disabled in Supabase dashboard (Authentication > Sign In / Providers)")
    } else if (g.error) {
      check("Anonymous sign-in", false, `${g.error.code}: ${g.error.message}`)
    } else {
      created.push(g.data.user.id)
      check("Anonymous sign-in returns a session", !!g.data.session && g.data.user.is_anonymous === true)
      const { data: gp } = await guest.from("profiles").select("role, is_anonymous").eq("id", g.data.user.id).single()
      check("Guest profile is citizen + is_anonymous", gp?.role === "citizen" && gp?.is_anonymous === true, JSON.stringify(gp))
      const { data: gAll } = await guest.from("profiles").select("id")
      check("Guest sees only own profile", gAll?.length === 1)
      const ga = await ca2.rpc("set_user_role", { target_user: g.data.user.id, new_role: "authority" })
      check("Admin cannot elevate a guest account", !!ga.error, ga.error?.message)
    }

    await ca.auth.signOut()
    const { data: afterOut } = await ca.auth.getSession()
    check("Logout clears the session", !afterOut.session)
  } catch (e) {
    check("Unexpected error", false, e.message)
  } finally {
    for (const id of created) await admin.auth.admin.deleteUser(id)
    const ids = created.length ? created : ["00000000-0000-0000-0000-000000000000"]
    const { count } = await admin.from("profiles").select("id", { count: "exact", head: true }).in("id", ids)
    check("Cleanup: test users and profiles removed (cascade)", count === 0)
    const failed = results.filter((r) => !r.pass).length
    console.log(`\n${results.length - failed}/${results.length} passed`)
    process.exit(failed ? 1 : 0)
  }
})()

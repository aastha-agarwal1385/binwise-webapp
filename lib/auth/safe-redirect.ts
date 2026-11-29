/**
 * Returns a same-origin relative path, or "/" for anything that could
 * redirect off-site (absolute URLs, protocol-relative "//", backslash tricks).
 */
export function safeNextPath(value: unknown): string {
  if (typeof value !== "string" || value.length === 0 || value.length > 512) return "/"
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return "/"
  if (/[\u0000-\u001f\\]/.test(value)) return "/"
  try {
    const parsed = new URL(value, "http://binwise.local")
    if (parsed.origin !== "http://binwise.local") return "/"
    return `${parsed.pathname}${parsed.search}${parsed.hash}`
  } catch {
    return "/"
  }
}

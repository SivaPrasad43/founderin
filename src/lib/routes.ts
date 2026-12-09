export const ROUTES = {
  landing: "/",
  home: "/home",
  onboarding: "/onboarding",
  profile: "/profile",
  authCallback: "/auth/callback",
  authError: "/auth/error",
  communityJoin: "/community/join",
  admin: "/admin",
  welcome: "/welcome",
  terms: "/terms",
  privacy: "/privacy",
  feed: "/feed",
  requests: "/requests",
} as const

export const adminMemberPath = (id: string) => `${ROUTES.admin}/members/${id}`
export const memberPath = (id: string) => `/members/${id}`

/** Paths that require a signed-in user (checked optimistically in proxy). */
export const PROTECTED_PREFIXES = [
  ROUTES.home,
  ROUTES.onboarding,
  ROUTES.profile,
  ROUTES.admin,
  ROUTES.welcome,
  ROUTES.feed,
  ROUTES.requests,
  "/members",
  "/community",
] as const

/** Only allow same-origin relative redirects (prevents open redirects). */
export function safeNextPath(next: string | null | undefined, fallback: string = ROUTES.home) {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) {
    return fallback
  }
  return next
}

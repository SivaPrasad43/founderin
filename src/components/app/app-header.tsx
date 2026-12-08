import { Suspense } from "react"
import Link from "next/link"
import { DashboardSquare01Icon } from "@hugeicons/core-free-icons"
import { Logo } from "@/components/brand/logo"
import { Icon } from "@/components/icon"
import { Skeleton } from "@/components/ui/skeleton"
import { isCurrentUserAdmin } from "@/features/admin/queries"
import { getCurrentProfile } from "@/features/profile/queries"
import { isProfileComplete } from "@/features/profile/schema"
import { ROUTES } from "@/lib/routes"
import { UserMenu } from "./user-menu"

export function AppHeader() {
  return (
    <header className="pt-safe sticky top-0 z-40 border-b border-brand-stroke bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/75">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href={ROUTES.home} aria-label="FounderIn home" className="flex items-center">
          <Logo tone="brand" width={132} />
        </Link>
        <Suspense fallback={<Skeleton className="size-8 rounded-full" />}>
          <HeaderUser />
        </Suspense>
      </div>
    </header>
  )
}

async function HeaderUser() {
  const profile = await getCurrentProfile()
  if (!profile) return null
  const onboarded = isProfileComplete(profile)
  const isAdmin = onboarded && (await isCurrentUserAdmin())
  return (
    <div className="flex items-center gap-2 sm:gap-3">
      {isAdmin && (
        <Link
          href={ROUTES.admin}
          aria-label="Dashboard"
          className="inline-flex h-9 items-center gap-2 rounded-[3px] border border-brand-stroke bg-white px-2.5 text-[13px] font-medium text-brand-ink transition-colors hover:border-brand-blue/50 hover:text-brand-blue sm:px-3"
        >
          <Icon icon={DashboardSquare01Icon} size={16} />
          <span className="hidden sm:inline">Dashboard</span>
        </Link>
      )}
      <UserMenu
        name={profile.full_name || profile.email || "Member"}
        email={profile.email}
        avatarUrl={profile.avatar_url}
        onboarded={onboarded}
        isAdmin={isAdmin}
      />
    </div>
  )
}

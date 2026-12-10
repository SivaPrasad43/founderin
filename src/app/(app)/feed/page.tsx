import { Suspense } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRight01Icon,
  CheckmarkBadge01Icon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  Location01Icon,
  PencilEdit01Icon,
  SecurityCheckIcon,
  UserAdd01Icon,
} from "@hugeicons/core-free-icons"
import { formatLocation, optionLabel, roleLabel } from "@/components/admin/format"
import { MemberAvatar } from "@/components/app/user-menu"
import { Icon } from "@/components/icon"
import { Pager } from "@/components/feed/pager"
import { PostCard } from "@/components/feed/post-card"
import { StartPost } from "@/components/feed/start-post"
import { PANEL } from "@/components/feed/styles"
import { Skeleton } from "@/components/ui/skeleton"
import { listPosts, parsePage, type FeedPost } from "@/features/feed/queries"
import { getViewer, listRequests, type RequestRow, type Viewer } from "@/features/requests/queries"
import { INDUSTRIES } from "@/lib/constants"
import { memberPath, ROUTES } from "@/lib/routes"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "Feed" }

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

/** Three rails on wide screens; breaks out of the app's 5xl main column at xl. */
const GRID =
  "grid items-start gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,6fr)] xl:relative xl:left-1/2 xl:w-[min(1216px,calc(100vw-4rem))] xl:-translate-x-1/2 xl:grid-cols-[minmax(0,3fr)_minmax(0,6fr)_minmax(0,3fr)]"

export default function FeedPage(props: Props) {
  return (
    <Suspense fallback={<FeedSkeleton />}>
      <Feed {...props} />
    </Suspense>
  )
}

async function Feed({ searchParams }: Props) {
  const [sp, viewer, requests] = await Promise.all([searchParams, getViewer(), listRequests()])
  const page = parsePage(sp.page)
  const rawSector = Array.isArray(sp.sector) ? sp.sector[0] : sp.sector
  const sector = INDUSTRIES.find((i) => i.value === rawSector)?.value
  const { posts, hasMore } = await listPosts({ page, industry: sector })
  const allRequests = [...requests.received, ...requests.sent].sort((a, b) => b.created_at.localeCompare(a.created_at))
  const pendingReceived = requests.received.filter((r) => r.status === "pending").length
  const basePath = sector ? `${ROUTES.feed}?sector=${sector}` : ROUTES.feed

  return (
    <div className={GRID}>
      <aside className="grid gap-4 lg:sticky lg:top-6">
        <ProfileCard viewer={viewer} requestCount={allRequests.length} pendingReceived={pendingReceived} />
        <section className={`${PANEL} hidden gap-2 p-6 lg:grid`}>
          <h2 className="flex items-center gap-2 text-[16px] font-semibold text-brand-ink">
            <Icon icon={SecurityCheckIcon} size={18} className="text-brand-blue" />
            How contact works
          </h2>
          <p className="text-[13px] leading-[18px] text-pretty text-brand-muted">
            {viewer.isInvestor
              ? "Request contact from founders whose updates interest you. Phone numbers are shared only when they accept."
              : "Founders and builders share what they're working on. Investors can request contact; phone numbers are shared only when both agree."}
          </p>
        </section>
      </aside>

      <section aria-label="Community feed" className="grid min-w-0 gap-4">
        <div className="grid gap-4">
          <h1 className="text-[24px] leading-8 font-semibold tracking-[-0.4px] text-balance text-brand-ink">
            Latest from the community
          </h1>
          <nav aria-label="Filter updates by sector" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
            <Chip href={ROUTES.feed} active={!sector}>
              All updates
            </Chip>
            {INDUSTRIES.map((i) => (
              <Chip key={i.value} href={`${ROUTES.feed}?sector=${i.value}`} active={sector === i.value}>
                {i.label}
              </Chip>
            ))}
          </nav>
        </div>

        {!viewer.isInvestor && page === 1 && !sector && (
          <section className={`${PANEL} p-5 sm:p-6`} aria-label="New post">
            <StartPost
              userId={viewer.profile.id}
              name={viewer.profile.full_name || "Member"}
              avatarUrl={viewer.profile.avatar_url}
            />
          </section>
        )}
        {posts.map((post) => (
          <PostCard key={post.id} post={post} viewer={viewer} />
        ))}
        {!posts.length && (
          <p className={`${PANEL} p-8 text-center text-[13px] text-brand-muted`}>
            {page > 1
              ? "No more posts."
              : sector
                ? "No updates in this sector yet."
                : viewer.isInvestor
                  ? "No founder updates yet. Check back soon."
                  : "No posts yet. Be the first to share what you're building."}
          </p>
        )}
        <Pager basePath={basePath} page={page} hasMore={hasMore} />
      </section>

      <aside className="hidden gap-4 xl:sticky xl:top-6 xl:grid">
        <RecentIntroductions rows={allRequests.slice(0, 3)} viewerId={viewer.profile.id} />
        <ActiveBuilders posts={posts} viewerId={viewer.profile.id} />
      </aside>
    </div>
  )
}

function Chip({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "inline-flex shrink-0 items-center rounded-full px-4 py-1 text-[12px] leading-4 font-semibold whitespace-nowrap transition-colors",
        active
          ? "bg-brand-blue text-white"
          : "border border-brand-stroke bg-white text-brand-muted hover:bg-brand-canvas hover:text-brand-ink",
      )}
    >
      {children}
    </Link>
  )
}

function ProfileCard({
  viewer,
  requestCount,
  pendingReceived,
}: {
  viewer: Viewer
  requestCount: number
  pendingReceived: number
}) {
  const { profile } = viewer
  const name = profile.full_name || "Member"
  const location = formatLocation(profile.city, profile.country)

  return (
    <section className={`${PANEL} overflow-hidden`} aria-label="Your profile">
      <div className="h-16 border-b border-brand-stroke bg-brand-pale-blue" />
      <div className="-mt-8 grid justify-items-center gap-2 px-6 pb-6 text-center">
        <MemberAvatar name={name} avatarUrl={profile.avatar_url} className="size-16 border-2 border-white shadow-sm" />
        <div className="grid justify-items-center gap-1">
          <h2 className="text-[18px] leading-6 font-semibold tracking-[-0.15px] text-brand-ink">{name}</h2>
          {profile.role && (
            <span className="inline-flex items-center gap-1 rounded-full bg-brand-pale-blue px-2 py-1 text-[12px] leading-4 font-semibold text-brand-blue">
              <Icon icon={CheckmarkBadge01Icon} size={14} />
              {roleLabel(profile.role)}
            </span>
          )}
          {(profile.business_name || profile.organisation) && (
            <p className="text-[13px] text-brand-ink">{profile.business_name || profile.organisation}</p>
          )}
          {location !== "—" && (
            <p className="inline-flex items-center gap-1 text-[13px] text-brand-muted">
              <Icon icon={Location01Icon} size={14} />
              {location}
            </p>
          )}
        </div>
        <div className="mt-1 grid w-full grid-cols-2 gap-2 border-t border-brand-stroke pt-3">
          <Stat value={requestCount} label={viewer.isInvestor ? "Sent" : "Requests"} />
          <Stat value={viewer.phones.size} label="Connected" />
        </div>
      </div>
      <nav className="divide-y divide-brand-stroke border-t border-brand-stroke text-[14px] font-semibold text-brand-ink">
        <Link href={ROUTES.profile} className="flex items-center justify-between px-6 py-2.5 hover:bg-brand-canvas">
          <span className="inline-flex items-center gap-2">
            <Icon icon={PencilEdit01Icon} size={18} className="text-brand-muted" />
            Edit profile
          </span>
          <Icon icon={ArrowRight01Icon} size={18} className="text-brand-muted" />
        </Link>
        <Link href={ROUTES.requests} className="flex items-center justify-between px-6 py-2.5 hover:bg-brand-canvas">
          <span className="inline-flex items-center gap-2">
            <Icon icon={UserAdd01Icon} size={18} className="text-brand-muted" />
            Contact requests
          </span>
          {pendingReceived > 0 ? (
            <span className="rounded-full bg-brand-pale-blue px-2 py-0.5 font-mono text-[12px] text-brand-blue tabular-nums">
              {pendingReceived}
            </span>
          ) : (
            <Icon icon={ArrowRight01Icon} size={18} className="text-brand-muted" />
          )}
        </Link>
      </nav>
    </section>
  )
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="grid justify-items-center rounded-[10px] bg-brand-canvas py-1">
      <span className="text-[16px] font-semibold text-brand-ink tabular-nums">{value}</span>
      <span className="text-[12px] font-semibold text-brand-muted">{label}</span>
    </div>
  )
}

function introStatus(row: RequestRow, viewerId: string) {
  if (row.status === "accepted") return "Both agreed · Phone shared"
  if (row.status === "declined") return "Not accepted"
  return row.investor_id === viewerId ? "Awaiting their reply" : "Waiting for your reply"
}

function RecentIntroductions({ rows, viewerId }: { rows: RequestRow[]; viewerId: string }) {
  return (
    <section className={`${PANEL} grid gap-4 p-6`}>
      <header className="flex items-center justify-between gap-2">
        <h2 className="text-[16px] font-semibold text-brand-ink">Recent introductions</h2>
        <Link href={ROUTES.requests} className="text-[12px] font-semibold text-brand-blue hover:underline">
          See all
        </Link>
      </header>
      {rows.length ? (
        <ul className="grid gap-2">
          {rows.map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-2 rounded-[10px] bg-brand-canvas p-2.5">
              <div className="grid min-w-0">
                <span className="truncate text-[14px] font-semibold text-brand-ink">
                  {r.other?.business_name || r.other?.organisation || r.other?.full_name || "Member"}
                </span>
                <span className="text-[13px] text-brand-muted">{introStatus(r, viewerId)}</span>
              </div>
              <Icon
                icon={r.status === "accepted" ? CheckmarkCircle02Icon : Clock01Icon}
                size={18}
                className={cn("shrink-0", r.status === "accepted" ? "text-brand-blue" : "text-brand-muted")}
              />
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-[13px] text-brand-muted">No introductions yet.</p>
      )}
    </section>
  )
}

function ActiveBuilders({ posts, viewerId }: { posts: FeedPost[]; viewerId: string }) {
  const builders = [...new Map(posts.filter((p) => p.author && p.author_id !== viewerId).map((p) => [p.author_id, p.author!])).values()].slice(0, 4)
  if (!builders.length) return null

  return (
    <section className={`${PANEL} grid gap-4 p-6`}>
      <header>
        <h2 className="text-[16px] font-semibold text-brand-ink">Active builders</h2>
        <p className="text-[13px] text-brand-muted">Recently shared progress</p>
      </header>
      <ul className="grid gap-4">
        {builders.map((b) => {
          const name = b.full_name || "Member"
          const sub = [b.industry ? optionLabel(INDUSTRIES, b.industry) : null, b.city].filter(Boolean).join(" · ")
          return (
            <li key={b.id} className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <MemberAvatar name={name} avatarUrl={b.avatar_url} className="size-9" />
                <div className="grid min-w-0">
                  <span className="truncate text-[14px] font-semibold text-brand-ink">{name}</span>
                  {sub && <span className="truncate text-[13px] text-brand-muted">{sub}</span>}
                </div>
              </div>
              <Link
                href={memberPath(b.id)}
                className="shrink-0 rounded-[10px] border border-brand-stroke px-2 py-1 text-[12px] font-semibold text-brand-ink hover:bg-brand-canvas"
              >
                View
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

function FeedSkeleton() {
  return (
    <div className={GRID}>
      <Skeleton className="h-72 rounded-[14px]" />
      <div className="grid gap-4">
        <Skeleton className="h-8 w-72 rounded-[6px]" />
        <Skeleton className="h-64 rounded-[14px]" />
        <Skeleton className="h-64 rounded-[14px]" />
      </div>
      <Skeleton className="hidden h-56 rounded-[14px] xl:block" />
    </div>
  )
}

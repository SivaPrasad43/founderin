import { Suspense } from "react"
import type { Metadata } from "next"
import { MemberFilters } from "@/components/admin/member-filters"
import { MemberStats } from "@/components/admin/member-stats"
import { MemberTable } from "@/components/admin/member-table"
import { Pagination } from "@/components/admin/pagination"
import { PageIntro } from "@/components/app/page-intro"
import { Skeleton } from "@/components/ui/skeleton"
import { memberListQuery, parseMemberListParams } from "@/features/admin/params"
import { getMemberStats, listMembers, requireAdmin } from "@/features/admin/queries"
import { ROUTES } from "@/lib/routes"

export const metadata: Metadata = { title: "Dashboard", robots: { index: false } }

type SearchParams = Promise<Record<string, string | string[] | undefined>>

export default function AdminPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <div className="grid gap-6">
      <PageIntro
        eyebrow="Admin / Members"
        title={
          <>
            Dashboard<span className="text-brand-orange">.</span>
          </>
        }
        description="Everyone who has signed in to FounderIn, newest first."
      />
      <Suspense fallback={<DashboardSkeleton />}>
        <Dashboard searchParams={searchParams} />
      </Suspense>
    </div>
  )
}

async function Dashboard({ searchParams }: { searchParams: SearchParams }) {
  await requireAdmin()
  const params = parseMemberListParams(await searchParams)
  const [stats, list] = await Promise.all([getMemberStats(), listMembers(params)])

  return (
    <div className="grid gap-5">
      <MemberStats stats={stats} />
      <MemberFilters params={params} />
      <MemberTable rows={list.rows} backHref={`${ROUTES.admin}${memberListQuery(params)}`} />
      {list.total > 0 && <Pagination params={params} pageCount={list.pageCount} total={list.total} />}
    </div>
  )
}

function DashboardSkeleton() {
  return (
    <div className="grid gap-5">
      <div className="grid gap-2.5 sm:grid-cols-3 lg:grid-cols-[repeat(3,1fr)_2fr]">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-[82px] rounded-[6px]" />
        ))}
      </div>
      <Skeleton className="h-11 rounded-[3px]" />
      <Skeleton className="h-[420px] rounded-[6px]" />
    </div>
  )
}

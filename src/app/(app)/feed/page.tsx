import { Suspense } from "react"
import type { Metadata } from "next"
import { PageIntro } from "@/components/app/page-intro"
import { Pager } from "@/components/feed/pager"
import { PostCard } from "@/components/feed/post-card"
import { PostComposer } from "@/components/feed/post-composer"
import { CARD } from "@/components/feed/styles"
import { Skeleton } from "@/components/ui/skeleton"
import { listPosts, parsePage } from "@/features/feed/queries"
import { getViewer } from "@/features/requests/queries"
import { ROUTES } from "@/lib/routes"

export const metadata: Metadata = { title: "Feed" }

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export default function FeedPage(props: Props) {
  return (
    <div className="mx-auto max-w-2xl">
      <PageIntro
        eyebrow="Startup feed"
        title={
          <>
            What&apos;s being built<span className="text-brand-orange">.</span>
          </>
        }
        description="Founders and builders share what they're working on. Investors can request contact; phone numbers are shared only when both agree."
      />
      <Suspense fallback={<FeedSkeleton />}>
        <Feed {...props} />
      </Suspense>
    </div>
  )
}

async function Feed({ searchParams }: Props) {
  const [sp, viewer] = await Promise.all([searchParams, getViewer()])
  const page = parsePage(sp.page)
  const { posts, hasMore } = await listPosts({ page })

  return (
    <div className="grid gap-4">
      {!viewer.isInvestor && page === 1 && (
        <section className={`${CARD} p-4 sm:p-5`} aria-label="New post">
          <PostComposer userId={viewer.profile.id} />
        </section>
      )}
      {posts.map((post) => (
        <PostCard key={post.id} post={post} viewer={viewer} />
      ))}
      {!posts.length && (
        <p className={`${CARD} p-8 text-center text-[13px] text-brand-muted`}>
          {page > 1 ? "No more posts." : "No posts yet. Be the first to share what you're building."}
        </p>
      )}
      <Pager basePath={ROUTES.feed} page={page} hasMore={hasMore} />
    </div>
  )
}

function FeedSkeleton() {
  return (
    <div className="grid gap-4">
      <Skeleton className="h-44 rounded-[6px]" />
      <Skeleton className="h-56 rounded-[6px]" />
      <Skeleton className="h-56 rounded-[6px]" />
    </div>
  )
}

import Link from "next/link"
import { formatDateTime, optionLabel, roleLabel, timeAgo } from "@/components/admin/format"
import { MemberAvatar } from "@/components/app/user-menu"
import type { FeedPost } from "@/features/feed/queries"
import type { Viewer } from "@/features/requests/queries"
import { INDUSTRIES } from "@/lib/constants"
import { memberPath } from "@/lib/routes"
import { ContactArea } from "./contact-area"
import { ExpandableText } from "./expandable-text"
import { PostMenu } from "./post-menu"
import { PANEL } from "./styles"

export function PostCard({ post, viewer }: { post: FeedPost; viewer: Viewer }) {
  const { author } = post
  const name = author?.full_name || "Member"
  const isAuthor = post.author_id === viewer.profile.id
  const edited = post.updated_at.slice(0, 19) !== post.created_at.slice(0, 19)
  const headline = [roleLabel(author?.role ?? null), author?.business_name].filter(Boolean).join(" · ")
  const sector = author?.industry ? optionLabel(INDUSTRIES, author.industry) : null

  return (
    <article className={`${PANEL} grid gap-4 p-5 sm:p-6`}>
      <header className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <Link href={memberPath(post.author_id)} className="shrink-0">
            <MemberAvatar name={name} avatarUrl={author?.avatar_url ?? null} className="size-10 border border-brand-stroke" />
          </Link>
          <div className="grid min-w-0">
            <Link
              href={memberPath(post.author_id)}
              className="truncate text-[16px] leading-[22px] font-semibold text-brand-ink hover:text-brand-blue"
            >
              {name}
            </Link>
            <p className="truncate text-[13px] leading-[18px] text-brand-muted">
              {headline && `${headline} · `}
              <time dateTime={post.created_at} title={formatDateTime(post.created_at)} className="tabular-nums">
                {timeAgo(post.created_at)}
              </time>
              {edited && " · Edited"}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {sector && (
            <span className="hidden rounded-full bg-brand-canvas px-2.5 py-1 text-[12px] font-semibold text-brand-muted sm:inline">
              {sector}
            </span>
          )}
          {(isAuthor || viewer.isAdmin) && <PostMenu post={post} authorId={isAuthor ? viewer.profile.id : undefined} />}
        </div>
      </header>

      <ExpandableText text={post.body} />

      {post.image_url && (
        <div className="overflow-hidden rounded-[12px] border border-brand-stroke bg-brand-canvas">
          {/* eslint-disable-next-line @next/next/no-img-element -- user upload from Supabase storage */}
          <img src={post.image_url} alt="" loading="lazy" className="aspect-video w-full object-cover" />
        </div>
      )}

      {author && (
        <footer className="border-t border-brand-stroke pt-3 empty:hidden">
          <ContactArea member={author} viewer={viewer} />
        </footer>
      )}
    </article>
  )
}

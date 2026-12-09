import Link from "next/link"
import { formatDateTime, roleLabel } from "@/components/admin/format"
import { MemberAvatar } from "@/components/app/user-menu"
import type { FeedPost } from "@/features/feed/queries"
import type { Viewer } from "@/features/requests/queries"
import { memberPath } from "@/lib/routes"
import { ContactArea } from "./contact-area"
import { PostMenu } from "./post-menu"
import { CARD } from "./styles"

export function PostCard({ post, viewer }: { post: FeedPost; viewer: Viewer }) {
  const { author } = post
  const name = author?.full_name || "Member"
  const isAuthor = post.author_id === viewer.profile.id
  const edited = post.updated_at.slice(0, 19) !== post.created_at.slice(0, 19)

  return (
    <article className={`${CARD} grid gap-4 p-4 sm:p-5`}>
      <header className="flex items-start gap-3">
        <Link href={memberPath(post.author_id)} className="shrink-0">
          <MemberAvatar name={name} avatarUrl={author?.avatar_url ?? null} className="size-10" />
        </Link>
        <div className="grid min-w-0 flex-1 gap-0.5">
          <Link href={memberPath(post.author_id)} className="truncate text-[14px] font-medium text-brand-ink hover:text-brand-blue">
            {name}
          </Link>
          <p className="truncate text-[12px] text-brand-muted">
            {[roleLabel(author?.role ?? null), author?.business_name].filter(Boolean).join(" · ")}
            {" · "}
            <time dateTime={post.created_at}>{formatDateTime(post.created_at)}</time>
            {edited && " · edited"}
          </p>
        </div>
        {(isAuthor || viewer.isAdmin) && <PostMenu post={post} authorId={isAuthor ? viewer.profile.id : undefined} />}
      </header>
      <p className="text-[14px] leading-relaxed break-words whitespace-pre-wrap text-brand-ink">{post.body}</p>
      {post.image_url && (
        // eslint-disable-next-line @next/next/no-img-element -- user upload from Supabase storage
        <img src={post.image_url} alt="" loading="lazy" className="max-h-[480px] w-full rounded-[4px] border border-brand-stroke object-cover" />
      )}
      {author && (
        <footer className="empty:hidden">
          <ContactArea member={author} viewer={viewer} />
        </footer>
      )}
    </article>
  )
}

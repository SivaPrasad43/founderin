import { Suspense } from "react"
import type { Metadata } from "next"
import { formatLocation, optionLabel, roleLabel } from "@/components/admin/format"
import { MemberAvatar } from "@/components/app/user-menu"
import { ContactArea } from "@/components/feed/contact-area"
import { Pager } from "@/components/feed/pager"
import { PostCard } from "@/components/feed/post-card"
import { CARD } from "@/components/feed/styles"
import { Skeleton } from "@/components/ui/skeleton"
import { getMemberCard, listPosts, parsePage } from "@/features/feed/queries"
import { getViewer } from "@/features/requests/queries"
import { BUSINESS_ROLES, BUSINESS_STAGES, INDUSTRIES, type MemberRole } from "@/lib/constants"
import { memberPath } from "@/lib/routes"

export const metadata: Metadata = { title: "Member", robots: { index: false } }

type Props = {
  params: Promise<{ id: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default function MemberPage(props: Props) {
  return (
    <div className="mx-auto max-w-2xl">
      <Suspense
        fallback={
          <div className="grid gap-4">
            <Skeleton className="h-64 rounded-[6px]" />
            <Skeleton className="h-56 rounded-[6px]" />
          </div>
        }
      >
        <Member {...props} />
      </Suspense>
    </div>
  )
}

async function Member({ params, searchParams }: Props) {
  const [{ id }, sp] = await Promise.all([params, searchParams])
  const page = parsePage(sp.page)
  const [member, viewer, { posts, hasMore }] = await Promise.all([
    getMemberCard(id),
    getViewer(),
    listPosts({ page, authorId: id }),
  ])
  const name = member.full_name || "Member"
  const business = BUSINESS_ROLES.includes(member.role as MemberRole)
  const sectors = member.investment_sectors?.map((s) => optionLabel(INDUSTRIES, s)).join(", ")

  return (
    <div className="grid gap-6">
      <section className={CARD}>
        <header className="flex flex-col items-center gap-3 border-b border-brand-stroke p-5 text-center sm:flex-row sm:gap-4 sm:p-6 sm:text-left">
          <MemberAvatar name={name} avatarUrl={member.avatar_url} className="size-20 sm:size-16" />
          <div className="grid min-w-0 flex-1 justify-items-center gap-1 sm:justify-items-start">
            <h1 className="max-w-full truncate text-[20px] font-[450] text-brand-ink">{name}</h1>
            <p className="max-w-full truncate text-[13px] text-brand-muted">
              {[roleLabel(member.role), formatLocation(member.city, member.country)].join(" · ")}
            </p>
          </div>
          <ContactArea member={member} viewer={viewer} />
        </header>
        <dl className="grid gap-x-6 gap-y-4 p-5 text-[14px] sm:grid-cols-2 sm:p-6 sm:text-[13px]">
          {business && (
            <>
              <Field label="Business">{member.business_name}</Field>
              <Field label="Industry">{member.industry && optionLabel(INDUSTRIES, member.industry)}</Field>
              <Field label="Stage" wide>
                {member.business_stage && optionLabel(BUSINESS_STAGES, member.business_stage)}
              </Field>
              <Field label="About" wide>
                <span className="whitespace-pre-line break-words">{member.business_about}</span>
              </Field>
              <Field label="Website / social" wide>
                <ExternalLink url={member.website} />
              </Field>
            </>
          )}
          {member.role === "investor" && (
            <>
              <Field label="Organisation">{member.organisation}</Field>
              <Field label="Investment sectors" wide>{sectors}</Field>
            </>
          )}
          {member.role === "associate" && (
            <>
              <Field label="Expertise">{member.specialty}</Field>
              <Field label="LinkedIn / portfolio" wide>
                <ExternalLink url={member.linkedin_url} />
              </Field>
            </>
          )}
        </dl>
      </section>

      {(posts.length > 0 || page > 1) && (
        <section className="grid gap-4" aria-label={`Posts by ${name}`}>
          <h2 className="text-[13px] font-medium tracking-wide text-brand-muted uppercase">Posts</h2>
          {posts.map((post) => (
            <PostCard key={post.id} post={post} viewer={viewer} />
          ))}
          <Pager basePath={memberPath(id)} page={page} hasMore={hasMore} />
        </section>
      )}
    </div>
  )
}

/** Members can write this column through the API, so only link http(s) values. */
function ExternalLink({ url }: { url: string | null }) {
  if (!url) return null
  if (!/^https?:\/\//i.test(url)) return <span className="break-all">{url}</span>
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className="break-all text-brand-blue hover:underline">
      {url}
    </a>
  )
}

function Field({ label, wide, children }: { label: string; wide?: boolean; children: React.ReactNode }) {
  if (!children) return null
  return (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <dt className="mb-1 text-[11px] tracking-wide text-brand-muted uppercase">{label}</dt>
      <dd className="text-brand-ink">{children}</dd>
    </div>
  )
}

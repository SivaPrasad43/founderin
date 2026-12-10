import { Suspense } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { formatDateTime, roleLabel } from "@/components/admin/format"
import { PageIntro } from "@/components/app/page-intro"
import { MemberAvatar } from "@/components/app/user-menu"
import { ContactLinks } from "@/components/feed/contact-area"
import { RespondButtons } from "@/components/feed/respond-buttons"
import { CARD } from "@/components/feed/styles"
import { Skeleton } from "@/components/ui/skeleton"
import { getViewer, listRequests, type RequestRow } from "@/features/requests/queries"
import { ROUTES, memberPath } from "@/lib/routes"

export const metadata: Metadata = { title: "Contact requests" }

export default function RequestsPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <Suspense fallback={<Skeleton className="h-96 rounded-[6px]" />}>
        <Requests />
      </Suspense>
    </div>
  )
}

async function Requests() {
  const [{ isInvestor }, { received, sent }] = await Promise.all([getViewer(), listRequests()])
  return (
    <div className="grid gap-8">
      <PageIntro
        eyebrow="Connections"
        title={
          <>
            Contact requests<span className="text-brand-orange">.</span>
          </>
        }
        description={
          isInvestor
            ? "When a founder accepts your request, you'll both see each other's phone number."
            : "When you accept a request, you and the investor can see each other's phone number."
        }
      />
      {(!isInvestor || received.length > 0) && (
        <RequestList title="Received" rows={received} empty="No requests yet. Investors can request contact from your posts or profile." mine={false} />
      )}
      {(isInvestor || sent.length > 0) && (
        <RequestList
          title="Sent"
          rows={sent}
          empty={
            <>
              You haven&apos;t sent any requests. Browse the{" "}
              <Link href={ROUTES.feed} className="text-brand-blue hover:underline">
                feed
              </Link>{" "}
              to find founders.
            </>
          }
          mine
        />
      )}
    </div>
  )
}

function RequestList({
  title,
  rows,
  empty,
  mine,
}: {
  title: string
  rows: RequestRow[]
  empty: React.ReactNode
  /** True for requests the viewer sent. */
  mine: boolean
}) {
  return (
    <section className="grid gap-3">
      <h2 className="text-[13px] font-medium tracking-wide text-brand-muted uppercase">{title}</h2>
      {!rows.length && <p className={`${CARD} p-6 text-center text-[13px] text-brand-muted`}>{empty}</p>}
      {rows.map((r) => {
        const name = r.other?.full_name || "Member"
        const otherId = mine ? r.member_id : r.investor_id
        return (
          <article key={r.id} className={`${CARD} grid gap-3 p-4 sm:p-5`}>
            <header className="flex items-center gap-3">
              <Link href={memberPath(otherId)} className="shrink-0">
                <MemberAvatar name={name} avatarUrl={r.other?.avatar_url ?? null} className="size-10" />
              </Link>
              <div className="grid min-w-0 flex-1 gap-0.5">
                <Link href={memberPath(otherId)} className="truncate text-[14px] font-medium text-brand-ink hover:text-brand-blue">
                  {name}
                </Link>
                <p className="truncate text-[12px] text-brand-muted">
                  {[roleLabel(r.other?.role ?? null), r.other?.organisation || r.other?.business_name]
                    .filter(Boolean)
                    .join(" · ")}
                  {" · "}
                  {formatDateTime(r.created_at)}
                </p>
              </div>
            </header>
            {r.note && (
              <p className="rounded-[4px] bg-brand-canvas p-3 text-[13px] whitespace-pre-line break-words text-brand-ink">{r.note}</p>
            )}
            <footer>
              {r.status === "accepted" && r.phone ? (
                <ContactLinks phone={r.phone} />
              ) : r.status === "pending" ? (
                mine ? (
                  <Status>Waiting for a reply</Status>
                ) : (
                  <RespondButtons requestId={r.id} />
                )
              ) : (
                <Status>{r.status === "declined" ? (mine ? "Not accepted" : "Declined") : "Accepted"}</Status>
              )}
            </footer>
          </article>
        )
      })}
    </section>
  )
}

function Status({ children }: { children: React.ReactNode }) {
  return <span className="text-[12px] text-brand-muted">{children}</span>
}

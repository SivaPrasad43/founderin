import { Suspense } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft01Icon } from "@hugeicons/core-free-icons"
import {
  formatDateTime,
  formatPhone,
  roleDetailLabel,
  roleLabel,
} from "@/components/admin/format"
import { StatusBadge } from "@/components/admin/status-badge"
import { MemberAvatar } from "@/components/app/user-menu"
import { Icon } from "@/components/icon"
import { Skeleton } from "@/components/ui/skeleton"
import { getMember } from "@/features/admin/queries"
import { ROUTES, safeNextPath } from "@/lib/routes"

export const metadata: Metadata = { title: "Member", robots: { index: false } }

type Props = {
  params: Promise<{ id: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default function MemberPage(props: Props) {
  return (
    <div className="mx-auto max-w-2xl">
      <Suspense fallback={<MemberSkeleton />}>
        <MemberDetail {...props} />
      </Suspense>
    </div>
  )
}

async function MemberDetail({ params, searchParams }: Props) {
  const [{ id }, sp] = await Promise.all([params, searchParams])
  const member = await getMember(id)

  const rawBack = Array.isArray(sp.back) ? sp.back[0] : sp.back
  const back = safeNextPath(rawBack, ROUTES.admin)
  const backHref = back.startsWith(ROUTES.admin) ? back : ROUTES.admin

  const name = member.full_name || member.email || "Member"
  const detail = roleDetailLabel(member.investor_type, member.specialty)

  return (
    <>
      <Link
        href={backHref}
        className="mb-6 inline-flex items-center gap-1.5 text-[13px] text-brand-muted transition-colors hover:text-brand-blue"
      >
        <Icon icon={ArrowLeft01Icon} size={16} />
        All members
      </Link>

      <section className="rounded-[6px] border border-brand-stroke bg-white">
        <header className="flex items-center gap-4 border-b border-brand-stroke p-5 sm:p-6">
          <MemberAvatar name={name} avatarUrl={member.avatar_url} className="size-16" />
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-[20px] font-[450] text-brand-ink">{name}</h1>
            <p className="truncate text-[13px] text-brand-muted">{member.email ?? "—"}</p>
          </div>
          <StatusBadge registered={Boolean(member.onboarded_at)} />
        </header>

        <dl className="grid gap-x-6 gap-y-4 p-5 text-[13px] sm:grid-cols-2 sm:p-6">
          <Field label="Phone">
            {member.phone ? (
              <a href={`tel:${member.phone}`} className="text-brand-blue tabular-nums hover:underline">
                {formatPhone(member.phone)}
              </a>
            ) : (
              "—"
            )}
          </Field>
          <Field label="Email">
            {member.email ? (
              <a href={`mailto:${member.email}`} className="break-all text-brand-blue hover:underline">
                {member.email}
              </a>
            ) : (
              "—"
            )}
          </Field>
          <Field label="Role">{roleLabel(member.role)}</Field>
          <Field label={member.investor_type ? "Investor type" : "Expertise"}>{detail ?? "—"}</Field>
          <Field label="Signed up">{formatDateTime(member.created_at)}</Field>
          <Field label="Registered">{formatDateTime(member.onboarded_at)}</Field>
          <Field label="Joined community">{formatDateTime(member.community_joined_at)}</Field>
          <Field label="Last updated">{formatDateTime(member.updated_at)}</Field>
          <Field label="User ID" wide>
            <code className="font-mono text-[12px] break-all text-brand-muted">{member.id}</code>
          </Field>
        </dl>
      </section>
    </>
  )
}

function Field({ label, wide, children }: { label: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <dt className="mb-1 text-[11px] tracking-wide text-brand-muted uppercase">{label}</dt>
      <dd className="text-brand-ink">{children}</dd>
    </div>
  )
}

function MemberSkeleton() {
  return (
    <div className="grid gap-6">
      <Skeleton className="h-4 w-28" />
      <Skeleton className="h-[380px] rounded-[6px]" />
    </div>
  )
}

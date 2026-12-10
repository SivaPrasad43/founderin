import { Suspense } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft01Icon, Call02Icon, Mail01Icon, WhatsappIcon } from "@hugeicons/core-free-icons"
import {
  formatDateTime,
  formatLocation,
  formatPhone,
  optionLabel,
  roleLabel,
} from "@/components/admin/format"
import { RoleSelect } from "@/components/admin/role-select"
import { StatusBadge } from "@/components/admin/status-badge"
import { MemberAvatar } from "@/components/app/user-menu"
import { Icon } from "@/components/icon"
import { Skeleton } from "@/components/ui/skeleton"
import { getMember } from "@/features/admin/queries"
import { BUSINESS_ROLES, BUSINESS_STAGES, INDUSTRIES, LOOKING_FOR, type MemberRole } from "@/lib/constants"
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
  const business = BUSINESS_ROLES.includes(member.role as MemberRole)
  const labels = (options: Parameters<typeof optionLabel>[0], values: string[] | null) =>
    values?.map((v) => optionLabel(options, v)).join(", ") || "—"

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
        <header className="flex flex-col items-center gap-3 border-b border-brand-stroke p-5 text-center sm:flex-row sm:gap-4 sm:p-6 sm:text-left">
          <MemberAvatar name={name} avatarUrl={member.avatar_url} className="size-20 sm:size-16" />
          <div className="grid min-w-0 flex-1 justify-items-center gap-1 sm:justify-items-start">
            <h1 className="max-w-full truncate text-[20px] font-[450] text-brand-ink">{name}</h1>
            {member.onboarded_at && member.role ? (
              <RoleSelect memberId={member.id} role={member.role} />
            ) : (
              <p className="max-w-full truncate text-[13px] text-brand-muted">
                {member.role ? roleLabel(member.role) : "No role yet"}
              </p>
            )}
          </div>
          <StatusBadge registered={Boolean(member.onboarded_at)} />
        </header>

        {(member.phone || member.email) && (
          <div className="grid grid-cols-3 gap-2 border-b border-brand-stroke p-4 sm:hidden">
            <ContactAction href={member.phone ? `tel:${member.phone}` : null} icon={Call02Icon} label="Call" />
            <ContactAction
              href={member.phone ? `https://wa.me/${member.phone.replace(/\D/g, "")}` : null}
              icon={WhatsappIcon}
              label="WhatsApp"
              external
            />
            <ContactAction href={member.email ? `mailto:${member.email}` : null} icon={Mail01Icon} label="Email" />
          </div>
        )}

        <dl className="grid gap-x-6 gap-y-4 p-5 text-[14px] sm:grid-cols-2 sm:p-6 sm:text-[13px]">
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
          <Field label="Location">{formatLocation(member.city, member.country)}</Field>
          {business && (
            <>
              <Field label="Business name">{member.business_name ?? "—"}</Field>
              <Field label="Industry">{member.industry ? optionLabel(INDUSTRIES, member.industry) : "—"}</Field>
              <Field label="Business stage" wide>
                {member.business_stage ? optionLabel(BUSINESS_STAGES, member.business_stage) : "—"}
              </Field>
              <Field label="About" wide>
                <span className="whitespace-pre-line break-words">{member.business_about ?? "—"}</span>
              </Field>
              <Field label="Website / social" wide>
                <ExternalLink url={member.website} />
              </Field>
            </>
          )}
          {member.role === "investor" && (
            <>
              <Field label="Organisation">{member.organisation ?? "—"}</Field>
              <Field label="Investment sectors" wide>{labels(INDUSTRIES, member.investment_sectors)}</Field>
            </>
          )}
          {member.role === "associate" && (
            <>
              <Field label="Expertise">{member.specialty ?? "—"}</Field>
              <Field label="LinkedIn / portfolio" wide>
                <ExternalLink url={member.linkedin_url} />
              </Field>
            </>
          )}
          <Field label="Looking for" wide>{labels(LOOKING_FOR, member.looking_for)}</Field>
          <Field label="Accepted terms">{formatDateTime(member.terms_accepted_at)}</Field>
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

/** Members can write this column through the API, so only link http(s) values. */
function ExternalLink({ url }: { url: string | null }) {
  if (!url) return "—"
  if (!/^https?:\/\//i.test(url)) return <span className="break-all">{url}</span>
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className="break-all text-brand-blue hover:underline">
      {url}
    </a>
  )
}

function ContactAction({
  href,
  icon,
  label,
  external,
}: {
  href: string | null
  icon: typeof Call02Icon
  label: string
  external?: boolean
}) {
  const className =
    "flex h-14 flex-col items-center justify-center gap-1 rounded-[4px] border border-brand-stroke text-[11px] font-medium"
  if (!href) {
    return (
      <span aria-disabled className={`${className} text-brand-muted opacity-50`}>
        <Icon icon={icon} size={18} />
        {label}
      </span>
    )
  }
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={`${className} bg-white text-brand-ink transition-colors active:bg-brand-tint`}
    >
      <Icon icon={icon} size={18} className="text-brand-blue" />
      {label}
    </a>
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

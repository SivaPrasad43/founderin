import { Suspense } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft01Icon } from "@hugeicons/core-free-icons"
import { PageIntro } from "@/components/app/page-intro"
import { Icon } from "@/components/icon"
import { ProfileForm } from "@/components/onboarding/profile-form"
import { Skeleton } from "@/components/ui/skeleton"
import { updateProfile } from "@/features/profile/actions"
import { requireOnboardedProfile } from "@/features/profile/queries"
import { ROUTES } from "@/lib/routes"

export const metadata: Metadata = { title: "Your profile" }

export default function ProfilePage() {
  return (
    <div className="mx-auto max-w-2xl">
      <Link
        href={ROUTES.home}
        className="mb-6 inline-flex items-center gap-1.5 text-[13px] text-brand-muted transition-colors hover:text-brand-blue"
      >
        <Icon icon={ArrowLeft01Icon} size={16} />
        Member home
      </Link>
      <PageIntro
        eyebrow="Account / Profile"
        title={
          <>
            Your profile<span className="text-brand-orange">.</span>
          </>
        }
        description="Update your photo, contact details and how you take part."
      />
      <Suspense fallback={<Skeleton className="h-[480px] rounded-[6px]" />}>
        <ProfileContent />
      </Suspense>
    </div>
  )
}

async function ProfileContent() {
  const profile = await requireOnboardedProfile()
  return (
    <div className="grid gap-4">
      {profile.email && (
        <p className="text-[13px] text-brand-muted">
          Signed in with Google as <span className="font-medium text-brand-ink">{profile.email}</span>
        </p>
      )}
      <section aria-label="Profile" className="rounded-[6px] border border-brand-stroke bg-white p-5 sm:p-8">
        <ProfileForm
          action={updateProfile}
          submitLabel="Save changes"
          userId={profile.id}
          defaults={{
            fullName: profile.full_name,
            phone: profile.phone,
            avatarUrl: profile.avatar_url,
            googleAvatarUrl: profile.google_avatar_url,
            role: profile.role,
            investorType: profile.investor_type,
            specialty: profile.specialty,
          }}
        />
      </section>
    </div>
  )
}

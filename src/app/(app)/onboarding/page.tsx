import { Suspense } from "react"
import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { PageIntro } from "@/components/app/page-intro"
import { ProfileForm } from "@/components/onboarding/profile-form"
import { Skeleton } from "@/components/ui/skeleton"
import { completeOnboarding } from "@/features/profile/actions"
import { requireProfile } from "@/features/profile/queries"
import { ROUTES } from "@/lib/routes"

export const metadata: Metadata = { title: "Welcome" }

export default function OnboardingPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <PageIntro
        eyebrow="Step 01 / 02 — Your profile"
        title={
          <>
            Tell us about
            <br className="hidden sm:block" /> yourself<span className="text-brand-orange">.</span>
          </>
        }
        description="Set up your member profile so the community knows who you are. You can change it anytime."
      />
      <div className="rounded-[6px] border border-brand-stroke bg-white p-5 sm:p-8">
        <Suspense fallback={<FormSkeleton />}>
          <OnboardingForm />
        </Suspense>
      </div>
    </div>
  )
}

async function OnboardingForm() {
  const profile = await requireProfile()
  if (profile.onboarded_at) redirect(ROUTES.home)
  return (
    <ProfileForm
      action={completeOnboarding}
      submitLabel="Continue to community"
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
  )
}

function FormSkeleton() {
  return (
    <div className="grid gap-3">
      <div className="flex items-center gap-4">
        <Skeleton className="size-20 rounded-full" />
        <Skeleton className="h-9 w-32 rounded-[3px]" />
      </div>
      <Skeleton className="mt-3 h-11 w-full rounded-[3px]" />
      <Skeleton className="h-11 w-full rounded-[3px]" />
      <Skeleton className="mt-3 h-4 w-20" />
      <div className="grid gap-2.5 sm:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-[88px] rounded-[4px]" />
        ))}
      </div>
      <Skeleton className="mt-3 h-13 w-full rounded-[3px] sm:w-[260px]" />
    </div>
  )
}

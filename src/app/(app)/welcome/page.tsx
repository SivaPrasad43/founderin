import { Suspense } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { JoinCommunityButton } from "@/components/home/join-community-button"
import { Skeleton } from "@/components/ui/skeleton"
import { requireOnboardedProfile } from "@/features/profile/queries"
import { ROUTES } from "@/lib/routes"

export const metadata: Metadata = { title: "You’re in" }

export default function WelcomePage() {
  return (
    <div className="mx-auto max-w-2xl">
      <Suspense fallback={<Skeleton className="h-[320px] rounded-[6px]" />}>
        <WelcomeContent />
      </Suspense>
    </div>
  )
}

async function WelcomeContent() {
  const profile = await requireOnboardedProfile()
  const investor = profile.role === "investor"
  return (
    <div className="grid justify-items-start gap-4">
      <section className="grid w-full justify-items-start gap-4 rounded-[6px] bg-brand-blue p-6 text-white sm:p-10">
        <h1 className="tracking-display text-[clamp(34px,8vw,52px)] leading-[1.04] font-[450]">You’re in.</h1>
        <h2 className="text-[18px] font-medium">Welcome to Founder In.</h2>
        <p className="mb-2 max-w-md text-[14px] leading-[1.7] text-white/80">
          {investor
            ? "Browse founder updates on the feed and request contact with the ones you’d like to talk to. You can also join our private WhatsApp community."
            : "While we’re developing the platform, connect with fellow founders and business owners through our private WhatsApp community."}
        </p>
        <JoinCommunityButton joined={Boolean(profile.community_joined_at)} />
      </section>
      <Link href={investor ? ROUTES.feed : ROUTES.home} className="text-[13px] text-brand-muted hover:text-brand-blue">
        {investor ? "Browse the feed" : "Go to member home"}
      </Link>
    </div>
  )
}

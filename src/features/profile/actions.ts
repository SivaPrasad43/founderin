"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { publicEnv } from "@/lib/env"
import { createClient } from "@/lib/supabase/server"
import { ROUTES } from "@/lib/routes"
import {
  PROFILE_FIELDS,
  avatarFolderUrl,
  profileFormSchema,
  type ProfileField,
  type ProfileFormState,
} from "./schema"

function readProfileForm(formData: FormData) {
  // Empty and absent both mean "not provided".
  const single = Object.fromEntries([...formData].filter(([, v]) => v !== ""))
  return profileFormSchema.safeParse({
    ...single,
    investmentSectors: formData.getAll("investmentSectors"),
    lookingFor: formData.getAll("lookingFor"),
  })
}

const INVALID = "Please check the highlighted fields."

async function persistProfile(formData: FormData, { markOnboarded }: { markOnboarded: boolean }) {
  const parsed = readProfileForm(formData)
  if (!parsed.success) {
    const fieldErrors: NonNullable<ProfileFormState["fieldErrors"]> = {}
    for (const issue of parsed.error.issues) {
      const key = issue.path[0]
      if (PROFILE_FIELDS.includes(key as ProfileField) && !fieldErrors[key as ProfileField]) {
        fieldErrors[key as ProfileField] = issue.message
      }
    }
    return { ok: false, message: INVALID, fieldErrors } satisfies ProfileFormState
  }

  // Re-check the session inside the action — never trust the client.
  const supabase = await createClient()
  const { data: claimsData } = await supabase.auth.getClaims()
  const userId = claimsData?.claims?.sub
  if (!userId) redirect(ROUTES.landing)

  const { data: current, error: readError } = await supabase
    .from("profiles")
    .select("google_avatar_url, onboarded_at, terms_accepted_at, role")
    .eq("id", userId)
    .maybeSingle()
  if (readError || !current) {
    return { ok: false, message: "Could not save. Please try again." } satisfies ProfileFormState
  }

  // Mirrors the profiles_lock_investor_role trigger (0009): friendly error instead of a failed save.
  const role = parsed.data.role
  if (current.onboarded_at && current.role !== role && (current.role === "investor" || role === "investor")) {
    return {
      ok: false,
      message: INVALID,
      fieldErrors: { role: "Contact the FounderIn team to change to or from Investor." },
    } satisfies ProfileFormState
  }

  const needsConsent = !current.terms_accepted_at
  if (needsConsent && formData.get("consent") !== "on") {
    return {
      ok: false,
      message: INVALID,
      fieldErrors: { consent: "Please agree to continue." },
    } satisfies ProfileFormState
  }

  // Photo must be the member's own upload or their Google photo.
  const { avatar_url } = parsed.data
  const ownUpload =
    avatar_url?.startsWith(avatarFolderUrl(publicEnv.NEXT_PUBLIC_SUPABASE_URL, userId)) &&
    !avatar_url.includes("..")
  if (avatar_url && !ownUpload) {
    if (avatar_url !== current.google_avatar_url) {
      return {
        ok: false,
        message: INVALID,
        fieldErrors: { avatarUrl: "Upload a photo again." },
      } satisfies ProfileFormState
    }
  }

  const now = new Date().toISOString()
  const update = {
    ...parsed.data,
    ...(needsConsent && { terms_accepted_at: now }),
    ...(markOnboarded && !current.onboarded_at && { onboarded_at: now }),
  }

  const { error } = await supabase.from("profiles").update(update).eq("id", userId)
  if (error) {
    return { ok: false, message: "Could not save. Please try again." } satisfies ProfileFormState
  }
  return null
}

export async function completeOnboarding(
  _prev: ProfileFormState,
  formData: FormData,
): Promise<ProfileFormState> {
  const failure = await persistProfile(formData, { markOnboarded: true })
  if (failure) return failure
  revalidatePath("/", "layout")
  redirect(ROUTES.welcome)
}

export async function updateProfile(
  _prev: ProfileFormState,
  formData: FormData,
): Promise<ProfileFormState> {
  const failure = await persistProfile(formData, { markOnboarded: false })
  if (failure) return failure
  revalidatePath("/", "layout")
  return { ok: true, message: "Profile updated." }
}

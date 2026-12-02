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
  return profileFormSchema.safeParse({
    fullName: formData.get("fullName") ?? undefined,
    phoneCountry: formData.get("phoneCountry") || undefined,
    phoneNumber: formData.get("phoneNumber") ?? undefined,
    avatarUrl: formData.get("avatarUrl") || undefined,
    role: formData.get("role") || undefined,
    investorType: formData.get("investorType") || undefined,
    specialty: formData.get("specialty") || undefined,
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

  // Photo must be the member's own upload or their Google photo.
  const { avatar_url } = parsed.data
  const ownUpload =
    avatar_url?.startsWith(avatarFolderUrl(publicEnv.NEXT_PUBLIC_SUPABASE_URL, userId)) &&
    !avatar_url.includes("..")
  if (avatar_url && !ownUpload) {
    const { data: current } = await supabase
      .from("profiles")
      .select("google_avatar_url")
      .eq("id", userId)
      .maybeSingle()
    if (avatar_url !== current?.google_avatar_url) {
      return {
        ok: false,
        message: INVALID,
        fieldErrors: { avatarUrl: "Upload a photo again." },
      } satisfies ProfileFormState
    }
  }

  const update = markOnboarded
    ? { ...parsed.data, onboarded_at: new Date().toISOString() }
    : parsed.data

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
  redirect(ROUTES.home)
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

"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { publicEnv } from "@/lib/env"
import { ROUTES } from "@/lib/routes"
import { createClient } from "@/lib/supabase/server"
import { isOwnPostImage, postFormSchema, type FormState } from "./schema"

async function session() {
  // Re-check the session inside the action — never trust the client.
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  const userId = data?.claims?.sub
  if (!userId) redirect(ROUTES.landing)
  return { supabase, userId }
}

const FAILED = "Could not save. Please try again."

/** Creates a post, or updates one when the form carries `postId`. */
export async function savePost(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = postFormSchema.safeParse({
    body: formData.get("body") ?? undefined,
    imageUrl: formData.get("imageUrl") || undefined,
  })
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? FAILED }

  const { supabase, userId } = await session()
  const { body, imageUrl } = parsed.data
  if (imageUrl && !isOwnPostImage(imageUrl, publicEnv.NEXT_PUBLIC_SUPABASE_URL, userId)) {
    return { ok: false, error: "Upload the image again." }
  }
  const values = { body, image_url: imageUrl ?? null }

  const postId = formData.get("postId")
  if (typeof postId === "string" && postId) {
    const { data, error } = await supabase
      .from("posts")
      .update(values)
      .eq("id", postId)
      .eq("author_id", userId)
      .select("id")
    if (error || !data.length) return { ok: false, error: FAILED }
  } else {
    const { error } = await supabase.from("posts").insert({ author_id: userId, ...values })
    // RLS rejects investors and unregistered members.
    if (error?.code === "42501") return { ok: false, error: "Your member category can't post." }
    if (error) return { ok: false, error: FAILED }
  }

  revalidatePath("/", "layout")
  return { ok: true, message: postId ? "Post updated." : "Posted." }
}

/** Author deletes their post, or an admin deletes any post (RLS decides). */
export async function deletePost(postId: string): Promise<FormState> {
  const { supabase, userId } = await session()
  const { data, error } = await supabase
    .from("posts")
    .delete()
    .eq("id", postId)
    .select("author_id, image_url")
    .maybeSingle()
  if (error || !data) return { ok: false, error: "Could not delete the post." }

  // Best effort: remove the author's own image. shortcut: admin deletes leave the image in storage; add a service-role cleanup if storage grows.
  if (data.image_url && data.author_id === userId) {
    const path = data.image_url.split("/post-images/")[1]
    if (path) await supabase.storage.from("post-images").remove([path])
  }

  revalidatePath("/", "layout")
  return { ok: true, message: "Post deleted." }
}

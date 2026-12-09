import { z } from "zod"

export const POST_BODY_MAX = 2000
export const FEED_PAGE_SIZE = 20
export const POST_IMAGE_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"] as const
export const POST_IMAGE_MAX_BYTES = 5 * 1024 * 1024
export const REQUEST_NOTE_MAX = 300

/** Browsers submit newlines as \r\n; count them as one, like the textarea does. */
const multiline = (max: number, tooLong: string) =>
  z
    .string()
    .default("")
    .transform((v) => v.replace(/\r\n/g, "\n").trim())
    .pipe(z.string().max(max, { error: tooLong }))

export const postFormSchema = z.object({
  body: multiline(POST_BODY_MAX, `Keep your post under ${POST_BODY_MAX} characters.`).pipe(
    z.string().min(1, { error: "Write something about your startup." }),
  ),
  imageUrl: z.url().optional(),
})

export const contactRequestSchema = z.object({
  memberId: z.uuid(),
  note: multiline(REQUEST_NOTE_MAX, `Keep your note under ${REQUEST_NOTE_MAX} characters.`),
})

export type FormState = { ok: boolean; message?: string; error?: string }

/** Storage path prefix a member may use for post images. */
export function postImageFolderUrl(supabaseUrl: string, userId: string) {
  return `${supabaseUrl}/storage/v1/object/public/post-images/${userId}/`
}

/** Mirrors the posts_image_own_folder DB check. */
export function isOwnPostImage(url: string, supabaseUrl: string, userId: string) {
  return url.startsWith(postImageFolderUrl(supabaseUrl, userId)) && !url.includes("..")
}

"use client"

import { startTransition, useActionState, useRef, useState } from "react"
import { Cancel01Icon, Image01Icon, Loading03Icon } from "@hugeicons/core-free-icons"
import { toast } from "sonner"
import { Icon } from "@/components/icon"
import { Textarea } from "@/components/ui/textarea"
import { savePost } from "@/features/feed/actions"
import { POST_BODY_MAX, POST_IMAGE_MAX_BYTES, POST_IMAGE_MIME_TYPES, type FormState } from "@/features/feed/schema"
import { createClient } from "@/lib/supabase/client"
import { BTN, BTN_PRIMARY } from "./styles"

type PostComposerProps = {
  userId: string
  /** Editing an existing post; omit to create one. */
  post?: { id: string; body: string; image_url: string | null }
  onDone?: () => void
}

export function PostComposer({ userId, post, onDone }: PostComposerProps) {
  const [body, setBody] = useState(post?.body ?? "")
  const [imageUrl, setImageUrl] = useState(post?.image_url ?? null)
  const [uploading, setUploading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const [, formAction, pending] = useActionState<FormState, FormData>(async (prev, data) => {
    const result = await savePost(prev, data)
    if (!result.ok) {
      toast.error(result.error)
      return result
    }
    toast.success(result.message)
    if (!post) {
      setBody("")
      setImageUrl(null)
    }
    onDone?.()
    return result
  }, { ok: false })

  async function upload(file: File | undefined) {
    if (!file) return
    if (!POST_IMAGE_MIME_TYPES.includes(file.type as (typeof POST_IMAGE_MIME_TYPES)[number])) {
      toast.error("Use a JPG, PNG or WebP image.")
      return
    }
    if (file.size > POST_IMAGE_MAX_BYTES) {
      toast.error("Image must be 5MB or smaller.")
      return
    }
    setUploading(true)
    const ext = file.type.split("/")[1]
    const path = `${userId}/${crypto.randomUUID()}.${ext}`
    const storage = createClient().storage.from("post-images")
    const { error } = await storage.upload(path, file, { contentType: file.type, cacheControl: "31536000" })
    setUploading(false)
    if (error) {
      toast.error("Upload failed. Please try again.")
      return
    }
    setImageUrl(storage.getPublicUrl(path).data.publicUrl)
  }

  return (
    <form
      action={formAction}
      // React resets a form after its action, which would wipe the text on an error.
      onSubmit={(e) => {
        e.preventDefault()
        const data = new FormData(e.currentTarget)
        startTransition(() => formAction(data))
      }}
      className="grid gap-3"
    >
      {post && <input type="hidden" name="postId" value={post.id} />}
      <input type="hidden" name="imageUrl" value={imageUrl ?? ""} />
      <Textarea
        name="body"
        aria-label="Post"
        placeholder="Share an update about your startup: what you're building, milestones, what you need…"
        value={body}
        onChange={(e) => setBody(e.target.value)}
        maxLength={POST_BODY_MAX}
        className="min-h-28 rounded-[3px] bg-white text-[16px] sm:text-[14px]"
      />
      {imageUrl && (
        <div className="relative w-fit">
          {/* eslint-disable-next-line @next/next/no-img-element -- user upload from Supabase storage */}
          <img src={imageUrl} alt="Attached image" className="max-h-64 rounded-[4px] border border-brand-stroke" />
          <button
            type="button"
            onClick={() => setImageUrl(null)}
            aria-label="Remove image"
            className="absolute top-2 right-2 grid size-8 place-items-center rounded-full bg-black/60 text-white hover:bg-black/80"
          >
            <Icon icon={Cancel01Icon} size={16} />
          </button>
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => inputRef.current?.click()} disabled={uploading} className={BTN}>
            <Icon icon={uploading ? Loading03Icon : Image01Icon} size={16} className={uploading ? "animate-spin" : undefined} />
            {uploading ? "Uploading…" : imageUrl ? "Change image" : "Add image"}
          </button>
          <span className="text-[11px] text-brand-muted">
            {body.length} / {POST_BODY_MAX}
          </span>
        </div>
        <button type="submit" disabled={pending || uploading || !body.trim()} aria-busy={pending} className={BTN_PRIMARY}>
          {pending ? "Saving…" : post ? "Save" : "Post"}
        </button>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={POST_IMAGE_MIME_TYPES.join(",")}
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => {
          void upload(e.target.files?.[0])
          e.target.value = ""
        }}
      />
    </form>
  )
}

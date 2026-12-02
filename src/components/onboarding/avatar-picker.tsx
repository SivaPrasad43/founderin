"use client"

import { useRef, useState } from "react"
import { Loading03Icon, Upload04Icon } from "@hugeicons/core-free-icons"
import { MemberAvatar } from "@/components/app/user-menu"
import { Icon } from "@/components/icon"
import { AvatarCropDialog } from "@/components/onboarding/avatar-crop-dialog"
import { AVATAR_MIME_TYPES } from "@/features/profile/schema"
import { createClient } from "@/lib/supabase/client"

/** Picked image may be large; the cropped 512px JPEG we upload is far below the 2MB bucket limit. */
const SOURCE_MAX_BYTES = 10 * 1024 * 1024

type AvatarPickerProps = {
  userId: string
  name: string
  defaultUrl: string | null
  googleUrl: string | null
  error?: string
  onUploadingChange?: (uploading: boolean) => void
}

export function AvatarPicker({ userId, name, defaultUrl, googleUrl, error, onUploadingChange }: AvatarPickerProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [url, setUrl] = useState(defaultUrl)
  const [uploading, setUploading] = useState(false)
  const [localError, setLocalError] = useState<string>()
  const [cropSrc, setCropSrc] = useState<string | null>(null)

  function setBusy(busy: boolean) {
    setUploading(busy)
    onUploadingChange?.(busy)
  }

  function handleFile(file: File | undefined) {
    if (!file) return
    setLocalError(undefined)
    if (!AVATAR_MIME_TYPES.includes(file.type as (typeof AVATAR_MIME_TYPES)[number])) {
      setLocalError("Use a JPG, PNG or WebP image.")
      return
    }
    if (file.size > SOURCE_MAX_BYTES) {
      setLocalError("Image must be 10MB or smaller.")
      return
    }
    setCropSrc(URL.createObjectURL(file))
  }

  function closeCrop() {
    if (cropSrc) URL.revokeObjectURL(cropSrc)
    setCropSrc(null)
  }

  async function upload(blob: Blob) {
    closeCrop()
    setBusy(true)
    const path = `${userId}/avatar.jpg`
    const storage = createClient().storage.from("avatars")
    const { error: uploadError } = await storage.upload(path, blob, {
      upsert: true,
      contentType: "image/jpeg",
      cacheControl: "3600",
    })
    setBusy(false)
    if (uploadError) {
      setLocalError("Upload failed. Please try again.")
      return
    }
    setUrl(`${storage.getPublicUrl(path).data.publicUrl}?v=${Date.now()}`)
  }

  const message = localError ?? error
  const showGoogleReset = Boolean(googleUrl) && url !== googleUrl

  return (
    <div className="grid gap-2.5">
      <span className="text-[12px] font-medium text-[#494C50]">Profile photo</span>
      <div className="flex items-center gap-4">
        <MemberAvatar name={name || "Member"} avatarUrl={url} className="size-20" />
        <div className="grid gap-1.5">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              className="inline-flex h-9 items-center gap-2 rounded-[3px] border border-input bg-white px-3 text-[13px] font-medium text-brand-ink transition-colors hover:border-brand-blue/50 disabled:cursor-wait disabled:opacity-70"
            >
              <Icon icon={uploading ? Loading03Icon : Upload04Icon} size={16} className={uploading ? "animate-spin" : undefined} />
              {uploading ? "Uploading…" : "Upload photo"}
            </button>
            {showGoogleReset && (
              <button
                type="button"
                onClick={() => {
                  setLocalError(undefined)
                  setUrl(googleUrl)
                }}
                disabled={uploading}
                className="text-[12px] font-medium text-brand-blue underline-offset-2 hover:underline disabled:opacity-70"
              >
                Use Google photo
              </button>
            )}
          </div>
          {message ? (
            <p role="alert" className="text-[12px] text-destructive">
              {message}
            </p>
          ) : (
            <p className="text-[11px] text-brand-muted">JPG, PNG or WebP, up to 10MB. You can crop after picking.</p>
          )}
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={AVATAR_MIME_TYPES.join(",")}
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => {
          handleFile(e.target.files?.[0])
          e.target.value = ""
        }}
      />
      <input type="hidden" name="avatarUrl" value={url ?? ""} />
      <AvatarCropDialog src={cropSrc} onCancel={closeCrop} onCropped={(blob) => void upload(blob)} />
    </div>
  )
}

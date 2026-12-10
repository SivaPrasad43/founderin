"use client"

import { useState } from "react"
import { MemberAvatar } from "@/components/app/user-menu"
import { PostComposer } from "./post-composer"

/** Collapsed "Start a post" prompt that opens the full composer in place. */
export function StartPost({ userId, name, avatarUrl }: { userId: string; name: string; avatarUrl: string | null }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="grid gap-3">
      <div className="flex items-center gap-3">
        <MemberAvatar name={name} avatarUrl={avatarUrl} className="size-12" />
        {open ? (
          <>
            <p className="flex-1 text-[14px] font-semibold text-brand-ink">{name}</p>
            <button type="button" onClick={() => setOpen(false)} className="text-[13px] font-medium text-brand-muted hover:text-brand-ink">
              Cancel
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="h-12 flex-1 rounded-full border border-brand-stroke bg-brand-canvas/40 px-5 text-left text-[14px] font-medium text-brand-muted transition-colors hover:bg-brand-canvas"
          >
            Start a post — what are you building?
          </button>
        )}
      </div>
      {open && <PostComposer userId={userId} onDone={() => setOpen(false)} />}
    </div>
  )
}

"use client"

import { useState, useTransition } from "react"
import { Delete02Icon, MoreHorizontalIcon, PencilEdit01Icon } from "@hugeicons/core-free-icons"
import { toast } from "sonner"
import { Icon } from "@/components/icon"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { deletePost } from "@/features/feed/actions"
import { PostComposer } from "./post-composer"

type PostMenuProps = {
  post: { id: string; body: string; image_url: string | null }
  /** Set when the viewer is the author (can edit); admins only delete. */
  authorId?: string
}

export function PostMenu({ post, authorId }: PostMenuProps) {
  const [editing, setEditing] = useState(false)
  const [pending, startTransition] = useTransition()

  function remove() {
    if (!window.confirm("Delete this post? This can't be undone.")) return
    startTransition(async () => {
      const result = await deletePost(post.id)
      if (result.ok) toast.success(result.message)
      else toast.error(result.error)
    })
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label="Post options"
          disabled={pending}
          className="grid size-8 place-items-center rounded-[3px] text-brand-muted hover:bg-brand-canvas hover:text-brand-ink"
        >
          <Icon icon={MoreHorizontalIcon} size={18} />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {authorId && (
            <DropdownMenuItem onSelect={() => setEditing(true)}>
              <Icon icon={PencilEdit01Icon} size={16} />
              Edit
            </DropdownMenuItem>
          )}
          <DropdownMenuItem variant="destructive" onSelect={remove}>
            <Icon icon={Delete02Icon} size={16} />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {authorId && (
        <Dialog open={editing} onOpenChange={setEditing}>
          <DialogContent className="rounded-[5px] sm:max-w-[560px]">
            <DialogTitle className="text-[18px] font-medium">Edit post</DialogTitle>
            <PostComposer userId={authorId} post={post} onDone={() => setEditing(false)} />
          </DialogContent>
        </Dialog>
      )}
    </>
  )
}

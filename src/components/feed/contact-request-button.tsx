"use client"

import { startTransition, useActionState, useState } from "react"
import { UserAdd01Icon } from "@hugeicons/core-free-icons"
import { toast } from "sonner"
import { Icon } from "@/components/icon"
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { REQUEST_NOTE_MAX, type FormState } from "@/features/feed/schema"
import { sendContactRequest } from "@/features/requests/actions"
import { BTN, BTN_PRIMARY } from "./styles"

export function ContactRequestButton({ memberId, memberName }: { memberId: string; memberName: string }) {
  const [open, setOpen] = useState(false)
  const [note, setNote] = useState("")
  const [, formAction, pending] = useActionState<FormState, FormData>(async (prev, data) => {
    const result = await sendContactRequest(prev, data)
    if (result.ok) {
      toast.success(result.message)
      setOpen(false)
    } else toast.error(result.error)
    return result
  }, { ok: false })

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className={BTN}>
        <Icon icon={UserAdd01Icon} size={16} />
        Request contact
      </DialogTrigger>
      <DialogContent className="rounded-[5px] sm:max-w-[480px]">
        <DialogTitle className="text-[18px] font-medium">Connect with {memberName}</DialogTitle>
        <DialogDescription className="text-[13px] text-brand-muted">
          If {memberName} accepts, you&apos;ll both see each other&apos;s phone number. You can send one request.
        </DialogDescription>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            const data = new FormData(e.currentTarget)
            startTransition(() => formAction(data))
          }}
          className="grid gap-3"
        >
          <input type="hidden" name="memberId" value={memberId} />
          <Textarea
            name="note"
            aria-label="Note (optional)"
            placeholder="Add a short note (optional): who you are and why you'd like to talk."
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={REQUEST_NOTE_MAX}
            className="min-h-24 rounded-[3px] bg-white text-[13px] md:text-[13px]"
          />
          <div className="flex items-center justify-between gap-3">
            <span className="text-[11px] text-brand-muted">
              {note.length} / {REQUEST_NOTE_MAX}
            </span>
            <button type="submit" disabled={pending} aria-busy={pending} className={BTN_PRIMARY}>
              {pending ? "Sending…" : "Send request"}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

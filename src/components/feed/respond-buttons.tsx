"use client"

import { useTransition } from "react"
import { toast } from "sonner"
import { respondContactRequest } from "@/features/requests/actions"
import { BTN, BTN_PRIMARY } from "./styles"

export function RespondButtons({ requestId }: { requestId: string }) {
  const [pending, startTransition] = useTransition()
  const respond = (accept: boolean) =>
    startTransition(async () => {
      const result = await respondContactRequest(requestId, accept)
      if (result.ok) toast.success(result.message)
      else toast.error(result.error)
    })

  return (
    <div className="flex gap-2">
      <button type="button" disabled={pending} onClick={() => respond(true)} className={BTN_PRIMARY}>
        Accept
      </button>
      <button type="button" disabled={pending} onClick={() => respond(false)} className={BTN}>
        Decline
      </button>
    </div>
  )
}

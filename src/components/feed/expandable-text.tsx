"use client"

import { useLayoutEffect, useRef, useState } from "react"

/** Clamps long post text to a few lines with a "…see more" toggle. */
export function ExpandableText({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null)
  const [expanded, setExpanded] = useState(false)
  const [overflows, setOverflows] = useState(false)

  useLayoutEffect(() => {
    const el = ref.current
    if (el && !expanded) setOverflows(el.scrollHeight > el.clientHeight + 1)
  }, [text, expanded])

  return (
    <div>
      <p
        ref={ref}
        className={`text-[14px] leading-relaxed break-words whitespace-pre-wrap text-brand-ink ${expanded ? "" : "line-clamp-4"}`}
      >
        {text}
      </p>
      {overflows && !expanded && (
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className="mt-1 text-[13px] font-medium text-brand-muted hover:text-brand-blue hover:underline"
        >
          …see more
        </button>
      )}
    </div>
  )
}
